# Resume Framework

[한국어](README.md)

Create a resume as static site from a JSON configuration file. Change resume theme easily.

## Getting started

Requires Node.js 22 or later and npm.

```sh
npm install
# Edit resume.json with your information
npm run build
```

Open the root `index.html` in a browser to preview the result. It requires the root `styles.css` and, when a photo is configured, `dist/assets/`. The `dist/` directory contains `index.html`, `styles.css`, and the configured photo, if any. Publish the entire `dist/` directory to a static host such as GitHub Pages or Netlify. A successful build replaces the existing `dist/` directory, so do not keep separate files there.

To use another configuration file or show help, run the commands below. The output is written to `index.html`, `styles.css`, and `dist/` in the current working directory.

```sh
npm run build -- --config ./my-resume.json
npm run build -- --help
```

## Configuration

`theme`, `profile.name`, and `profile.headline` are required. `locale` is `ko` (default) or `en` and controls section headings and status text. Content you provide is not translated automatically.

```json
{
  "theme": "minimal",
  "locale": "en",
  "profile": {
    "name": "Alex Kim",
    "headline": "Backend Engineer"
  },
  "summary": "I build reliable services.",
  "speech": [
    { "title": "Running services in production", "date": "2024" }
  ]
}
```

Optionally, set page metadata with `meta.title` and `meta.description`. The `profile` object can also include `email`, `location`, `image`, `photo`, and `links`. Links use the form `{ "label": "GitHub", "url": "https://github.com/example" }` and support HTTP, HTTPS, or `mailto:` URLs.

In `profile.links` and `projects[].links`, every theme shows a logo before the link text when `label` matches GitHub, LinkedIn, YouTube, Pinterest, Instagram, X, Medium, or Hashnode. Matching ignores case and the link text keeps your original capitalization.

Resume sections appear in the order they are written in JSON. Omitted or empty sections are not displayed.

| Field | Content | Required fields in each array item |
| --- | --- | --- |
| `summary` | Introduction string | — |
| `experience` | Work experience | `company`, `role`, `startDate` |
| `projects` | Projects | `name` |
| `skills` | Skill groups | `category`, `items` (an array of strings) |
| `education` | Education | `institution` |
| `certifications` | Certifications | `name` |
| `awards` | Awards | `name` |
| `languages` | Languages | `name` |
| `openSource` | Open-source contributions | `name` |
| `publications` | Publications | `title` |
| `speech` | Talks | `title` |

Enter dates in `YYYY-MM` format, such as `2024-05`. For `speech.date`, a year such as `2024` is also accepted. Omit an experience entry's `endDate` to mark it as current. The JSON file supports `//` line comments. Build errors for syntax or invalid fields include the file name and line number.

[resume.json](resume.json) is an example configuration; see [src/types.ts](src/types.ts) for all fields. The example's `talks` key is not supported: rename it to `speech` to display its talks.

### Google Analytics

To track page views, set the top-level `google_analytics` field in `resume.json` to your GA4 web data stream's measurement ID (starting with `G-`) and run `npm run build`. The build adds the Google tag only to the `<head>` of `dist/index.html`. This setting creates no resume section or separate file. Leave the field empty or omit it to disable tracking.

### Profile photo

To display a photo in any theme, add `image` to `profile`. Replace the example URL with an HTTP or HTTPS image URL and set `visibility` to `"y"`.

```json
"image": {
  "url": "https://example.com/profile.jpg",
  "visibility": "y"
}
```

Set `visibility` to `"n"` to omit the image and its URL from the generated HTML. When `image` is present, the builder skips the local `photo` file even if the image is hidden. Remove `image` to use a local file.

Create an `assets/` directory beside the configuration file, place the photo there, and set, for example, `"photo": "assets/profile.jpg"`. JPG, JPEG, PNG, GIF, WebP, and AVIF are supported. The photo is copied to the same relative path in the build output. The `assets/` directory and the photo file itself cannot be symbolic links.

## Themes

Set `theme` to one of the names below and build again.

| Theme | Layout |
| --- | --- |
| `swiss` | Bold typography and red section numbers on a black-and-white page |
| `letterpress` | A traditional CV with a centered header and serif headings |
| `ledger` | A charcoal background with dates in a separate column beside each entry. Prints on white |
| `minimal` | A single column with subtle dividers |
| `executive` | A navy sidebar for the profile and contact details |
| `studio` | A career timeline and project cards |
| `editorial` | A warm paper background with section headings in the left margin |
| `prism` | A dark geometric header with teal accents |
| `github` | A GitHub-style profile sidebar and project list |

## Development

```sh
npm run lint       # Check resume.json formatting
npm run lint:fix   # Fix resume.json formatting
npm run typecheck  # Check TypeScript types
npm test           # Compile and run tests
```

## License

[MIT](LICENSE)
