frappe.ui.form.on("Marco Settings", {
	refresh(frm) {
		const site = frappe.utils.escape_html(window.location.origin);
		frm.get_field("help").$wrapper.html(`
			<div class="form-message blue">
				<p><b>${__("Allow this site in Marco first")}</b></p>
				<p>${__("In Marco, an owner or admin opens Settings, then Work apps, and adds this address:")}</p>
				<p><code>${site}</code></p>
				<p>${__("People see the button after they reload Desk.")}</p>
			</div>`);
	},
});
