# CSS Gradient Generator

Create a two-color linear gradient, preview the direction and copy a CSS background declaration.

**[Try the live online demo](https://xnian.app/generators/css-gradient-generator/?utm_source=github&utm_medium=referral&utm_campaign=css_gradient_generator)**

## Run locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:4321/. Use `npm run build` to generate a static site in `dist/`.

## How to use this tool

1. **Try it.** Choose two colors and set the angle. In CSS, 90 degrees points right and 180 degrees points down.

## Frequently asked questions

### How do I create a left-to-right gradient?

Set the direction to the right and use the first swatch for the left edge. Swap the colors to reverse the gradient. Example — linear-gradient(90deg, #2164cf, #66e4c0)

## License

[MIT](LICENSE). Third-party npm packages retain their own licenses.
