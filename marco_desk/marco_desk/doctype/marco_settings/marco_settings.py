import re
from urllib.parse import urlsplit

import frappe
from frappe import _
from frappe.model.document import Document


class MarcoSettings(Document):
	def validate(self):
		self.marco_address = clean_address(self.marco_address)
		self.workspace = (self.workspace or "").strip().lower()
		if self.workspace and not re.fullmatch(r"[a-z0-9][a-z0-9-]{0,63}", self.workspace):
			frappe.throw(_("Copy the workspace name exactly as Marco shows it under Work apps."))
		if self.enabled and not (self.marco_address and self.workspace):
			frappe.throw(_("Add the Marco address and workspace name before turning the button on."))

	def on_update(self):
		# Desk caches what boot.py returns for each signed-in user.
		frappe.clear_cache()


def clean_address(value):
	"""The exact origin of an https address. Plain http is accepted for this computer only."""
	value = (value or "").strip()
	if not value:
		return ""
	message = _("Enter Marco's full address, for example https://marco.example.com")
	try:
		url = urlsplit(value if "://" in value else f"https://{value}")
		port = url.port
	except ValueError:
		frappe.throw(message)
	host = (url.hostname or "").lower()
	local = host in ("localhost", "127.0.0.1")
	if url.scheme not in ("https", "http") or (url.scheme == "http" and not local):
		frappe.throw(message)
	if url.username or url.password or not re.fullmatch(r"[a-z0-9]([a-z0-9.-]*[a-z0-9])?", host):
		frappe.throw(message)
	default = 443 if url.scheme == "https" else 80
	return f"{url.scheme}://{host}" + (f":{port}" if port and port != default else "")
