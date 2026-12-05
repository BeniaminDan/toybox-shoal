<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="">

# Shoal

A shoal of little fish that follows you around.

[![Play it now](https://img.shields.io/badge/Play_it_now-shoal.beniamindan.com-ff8a65?style=for-the-badge&labelColor=07405a)](https://shoal.beniamindan.com)
[![More toys](https://img.shields.io/badge/More_toys-Playground-f4efe6?style=for-the-badge&labelColor=07405a)](https://beniamindan.com/playground)

<a href="https://shoal.beniamindan.com"><img src=".github/demo.webp" width="800" alt="A shoal of colourful fish swimming after the mouse"></a>

</div>

## How to play

- **Move your mouse**, or drag a finger, and the fish follow.
- **Tap** to scare them away.
- **30, 80 or 180 fish**: pick how big the shoal is.

## How it works

Each fish only looks at the fish near it. It stays close to them, keeps a bit of space, and swims the way they swim. That's enough for a shoal to form.

## Run it on your computer

You need [Node.js](https://nodejs.org). No build step, no dependencies.

```sh
npm start   # serves public/ at http://localhost:3000
npm test
```

## License

[MIT](LICENSE). Feel free to fork it.
