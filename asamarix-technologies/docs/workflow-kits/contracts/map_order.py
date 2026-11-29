"""Map a validated v1 REST intake body to a SOAP 1.1 envelope; no network I/O."""

import json
from pathlib import Path
from xml.etree import ElementTree as ET

from jsonschema import Draft202012Validator

ROOT = Path(__file__).resolve().parent
CONTRACT = json.loads((ROOT / "openapi.json").read_text())
INPUT = Draft202012Validator(CONTRACT["components"]["schemas"]["WorkOrder"])
SOAP = "http://schemas.xmlsoap.org/soap/envelope/"
MODEL = "urn:asamarix:facilities:v1"
TRADE = {"lighting": "ELEC", "climate": "HVAC"}
QUEUE = {"routine": "NORMAL", "urgent": "HIGH"}


def map_order(request):
    INPUT.validate(request)
    root = ET.Element(f"{{{SOAP}}}Envelope")
    body = ET.SubElement(root, f"{{{SOAP}}}Body")
    order = ET.SubElement(body, f"{{{MODEL}}}CreateWorkOrder")
    fields = {
        "ExternalId": request["requestId"],
        "Site": request["siteCode"],
        "Trade": TRADE[request["category"]],
        "Queue": QUEUE[request["priority"]],
    }
    for name, value in fields.items():
        ET.SubElement(order, f"{{{MODEL}}}{name}").text = value
    return ET.tostring(root, encoding="utf-8", xml_declaration=True)


if __name__ == "__main__":
    import argparse
    import sys

    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("input", type=Path, help="Local JSON work order")
    args = cli.parse_args()
    sys.stdout.buffer.write(
        map_order(json.loads(args.input.read_text(encoding="utf-8")))
    )
