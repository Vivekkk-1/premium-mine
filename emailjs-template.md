# EmailJS Template — Portfolio Contact Form

This template has been created in the signed-in EmailJS account.

## Template settings

- **Template name:** Vivek Portfolio Contact Form
- **Template ID:** `template_8dpcn8a`
- **To email:** `vivekdubey5960@gmail.com`
- **From name:** `{{name}} — Portfolio Contact`
- **Reply-to:** `{{email}}`
- **Subject:** `New portfolio inquiry from {{name}}`

## Email content

```text
You received a new message through your portfolio contact form.

Name: {{name}}
Email: {{email}}
Phone: {{phone}}

Message:
{{message}}
```

## Template variables

Use these exact variables. They match the `name` attributes in the portfolio form:

- `{{name}}`
- `{{email}}`
- `{{phone}}`
- `{{message}}`

## Connect it to the website

The template ID, service ID, and public key are now configured in `script.js`. The website uses `emailjs.sendForm`, which maps the form fields to template variables by their `name` attributes.

Do not place an EmailJS private key in the website.
