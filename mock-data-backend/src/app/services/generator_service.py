import json
import re
import uuid
from typing import Any, Dict, List, Union
from faker import Faker

fake = Faker()
PLACEHOLDER_RE = re.compile(r"\{\{([^}]+)\}\}")

def _gen_value(expr: str) -> Any:
    expr = expr.strip()
    if expr == "uuid":
        return str(uuid.uuid4())
    if expr == "email":
        return fake.unique.email()
    if expr == "full_name":
        return fake.name()
    raise ValueError(f"Unsupported placeholder expression: {expr}")