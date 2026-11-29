"""Offline acceptance checks. Run python verify.py in an ordinary Python session."""

import json
import unittest
from pathlib import Path

import jwt
from jsonschema import Draft202012Validator, ValidationError
from lxml import etree
from zeep import Client, Settings

from map_order import CONTRACT, MODEL, SOAP, map_order

ROOT = Path(__file__).resolve().parent


def data(name):
    return json.loads((ROOT / name).read_text())


def xml(name):
    parser = etree.XMLParser(no_network=True, resolve_entities=False, load_dtd=False)
    return etree.parse(str(ROOT / name), parser)


def payload(root):
    return root.find(f"{{{SOAP}}}Body")[0]


class ContractTests(unittest.TestCase):
    def test_rest_samples(self):
        from openapi_spec_validator import validate

        validate(CONTRACT)
        for name, file in [
            ("WorkOrder", "request.json"),
            ("Receipt", "receipt.json"),
            ("Error", "conflict.json"),
        ]:
            Draft202012Validator(CONTRACT["components"]["schemas"][name]).validate(
                data(file)
            )

    def test_mapping(self):
        actual = payload(etree.fromstring(map_order(data("request.json"))))
        expected = payload(xml("soap-request.xml").getroot())
        self.assertEqual(actual.tag, expected.tag)
        self.assertEqual(
            [(c.tag, c.text) for c in actual], [(c.tag, c.text) for c in expected]
        )
        schema = etree.XMLSchema(xml("work-order.xsd"))
        schema.assertValid(actual)
        schema.assertValid(payload(xml("soap-response.xml").getroot()))
        second = dict(data("request.json"), category="climate", priority="routine")
        result = payload(etree.fromstring(map_order(second)))
        self.assertEqual([child.text for child in result][-2:], ["HVAC", "NORMAL"])
        schema.assertValid(result)

    def test_contract_binding(self):
        client = Client(
            str(ROOT / "work-order.wsdl"),
            settings=Settings(forbid_dtd=True, forbid_entities=True),
        )
        message = client.create_message(
            client.service,
            "CreateWorkOrder",
            ExternalId="REQ-000174",
            Site="ART",
            Trade="ELEC",
            Queue="HIGH",
        )
        self.assertEqual(payload(message).tag, f"{{{MODEL}}}CreateWorkOrder")
        self.assertEqual(
            payload(xml("soap-fault.xml").getroot()).tag, f"{{{SOAP}}}Fault"
        )

    def test_invalid_input(self):
        with self.assertRaises(ValidationError):
            map_order(dict(data("request.json"), category="other"))

    def test_expired_signed_fixture(self):
        token = (ROOT / "expired-fixture.jwt").read_text().strip()
        public = jwt.PyJWK(data("fixture-jwks.json")["keys"][0])
        self.assertEqual(jwt.get_unverified_header(token)["kid"], public.key_id)
        with self.assertRaises(jwt.ExpiredSignatureError):
            jwt.decode(
                token,
                public.key,
                algorithms=["RS256"],
                issuer="https://identity.example.invalid",
                audience="campus-work-orders",
                options={"require": ["exp", "iat", "sub", "scope", "iss", "aud"]},
            )
        # Inspect the signed bytes against a local immutable specimen. No acceptance path.
        import base64
        from cryptography.hazmat.primitives import hashes
        from cryptography.hazmat.primitives.asymmetric import padding

        header, claims, signature = token.split(".")
        public.key.verify(
            base64.urlsafe_b64decode(signature + "=="),
            (header + "." + claims).encode("ascii"),
            padding.PKCS1v15(),
            hashes.SHA256(),
        )
        self.assertEqual(
            json.loads(base64.urlsafe_b64decode(claims + "===")),
            data("fixture-claims.json"),
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
