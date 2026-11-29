# Campus Facilities • Interface Control Document

**Owner** Facilities integration lead · **Version** 1.0 · **Release gate** Service owner and maintenance owner approve the reconciliation evidence. This package uses fictional systems. Hostnames use the reserved .invalid suffix. © Asamarix Technologies. Internal adaptation permitted. See the kit README for attribution and redistribution terms.

## Exchange

1. The service desk sends POST /v1/work-orders with Content-Type: application/json and an Authorization bearer token. The receiving adapter authenticates the client, derives the institution from its trusted identity mapping, checks workorders.write and validates the JSON against openapi.json.
2. Within one transaction the adapter records the institution, requestId, canonical request and pending outbox entry. It returns 202 only after commit. A matching replay receives the stored receipt. Different data under the same identity and ID returns 409. A 202 acknowledges durable intake only.
3. The worker claims the outbox entry with a bounded lease. Map its JSON using map_order.py. Send SOAP 1.1 over the maintenance system's agreed TLS connection with Content-Type: text/xml; charset=utf-8 and SOAPAction: "urn:asamarix:facilities:CreateWorkOrder". Use separately provisioned service credentials for this hop. Do not forward the caller token.
4. The maintenance system assigns WorkOrderId and returns the original ExternalId. Verify that ID against the pending record before completing it. Bind each institution to its own maintenance destination or namespace so that two institutions cannot collide on ExternalId. The fixture models a single campus.
5. On a SOAP client fault, place the item in review with the sanitized reason. On timeout, treat delivery as uncertain. Check the destination ledger before replay. Enable unattended retries only if the destination guarantees de-duplication on ExternalId. Otherwise require an operator decision. Retain the accepted receipt throughout recovery.

## Contract Files

| File | Use |
| --- | --- |
| openapi.json | Import into an OpenAPI 3.1 client or design tool. Review POST, bearer authentication, response codes and field constraints. |
| work-order.wsdl and work-order.xsd | Keep together and import the WSDL into a SOAP client. The binding uses document/literal. |
| request.json, receipt.json, conflict.json | Synthetic valid intake, accepted receipt and conflict response bodies. |
| soap-request.xml, soap-response.xml, soap-fault.xml | Worked request, acknowledgment and SOAP 1.1 client fault. |
| expired-fixture.jwt, fixture-jwks.json, fixture-claims.json | Inspect a signed compact JWT and its public verification key. The token expired on 1 January 2025. The private fixture key was discarded. |

## JWT and XML Handling Profile

Configure the expected issuer, audience, key source and algorithm independently of incoming tokens. Accept only RS256 for this contract. Verify signature, expiration, issuer, audience and the required scope before creating a receipt. Enforce active time bounds, including nbf when present, with bounded clock skew. Resolve kid only within the configured issuer's trusted key set. Treat an unknown signing key as a failed authentication after a bounded refresh. Keep tokens and raw authorization headers out of logs. The fixture key is solely for the offline checks.

Limit request bytes before parsing. Use local approved XML schemas, disable DTDs and external entities, and prohibit external schema lookups in the message parser. Validate the SOAP version, operation namespace, body and correlation ID before processing an acknowledgment. Limit payload retention to approved evidence fields.

## Local Acceptance

In a Python 3.11+ virtual environment, open the contracts directory and run:

    python -m pip install -r requirements.txt
    python verify.py
    python map_order.py request.json > mapped.xml

The checks validate the OpenAPI document and JSON examples, load the WSDL into a SOAP client, compare mapped fields with the XML fixture, and verify XSD conformance. JWT checks verify a historical signature and the expected expired-token rejection. Importing these files does not create a service or provision credentials. The mapper reads a local file and writes XML to standard output.

For staging, replace the example endpoints and configure dedicated test identities in the client. Record the owner, UTC test time, response, downstream order count and evidence ID for each workbook scenario. Repeat the duplicate, conflict and lost-acknowledgment cases against the actual persistence and queue implementation. Sign the operator handover after an independent maintainer reconciles a delayed record.

## References

- OpenAPI 3.1.0 — https://spec.openapis.org/oas/v3.1.0.html
- WSDL 1.1 — https://www.w3.org/TR/wsdl.html
- SOAP 1.1 — https://www.w3.org/TR/2000/NOTE-SOAP-20000508/
- JWT Best Current Practices — https://www.rfc-editor.org/rfc/rfc8725
- OWASP REST Security — https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html
