# Random Password Generator

A lightweight, client-side random password generator. No account, backend, analytics, or third-party JavaScript dependencies.

## Features

- Choose lowercase letters, uppercase letters, digits, and symbols.
- Generate 1–100 passwords at a time.
- Set the random portion length (1–256 characters).
- Add an optional prefix and suffix.
- Copy an individual password or copy all generated passwords.

## Security

Passwords are generated in the browser with the Web Crypto API (`crypto.getRandomValues()`) and rejection sampling to avoid modulo bias. Passwords are not sent to a server or stored by this site. Use a trusted, up-to-date browser and avoid generating passwords on a shared or compromised device.

## Website

The website source is maintained on the [`website` branch](https://github.com/sutriadi/random-password/tree/website).

To publish with GitHub Pages, open **Settings → Pages**, select **Deploy from a branch**, choose **website** and **/(root)**, then save.

## License

Unless otherwise stated, the source code in this repository is provided under the MIT License.
