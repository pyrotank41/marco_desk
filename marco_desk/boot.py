import frappe


def extend_bootinfo(bootinfo):
	"""Tell Desk where Marco is. Two addresses, no secrets and nothing about the user."""
	settings = frappe.get_cached_doc("Marco Settings")
	if not (settings.enabled and settings.marco_address and settings.workspace):
		return
	bootinfo.marco = {
		"address": settings.marco_address,
		"workspace": settings.workspace,
		"app": "ERPNext" if "erpnext" in frappe.get_installed_apps() else "Frappe",
	}
