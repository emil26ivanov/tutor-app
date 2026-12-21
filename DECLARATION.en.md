# AI use declaration

[Français](DECLARATION.md) · **English**

## Tool used

- **Claude**

## What it was used for

- **Understanding the material:** explanations of new topics or topics I was stuck on, like Vue Router (based on the course notes), `onMounted`, slots, JWT tokens and navigation guards.
- **Designing the website:** the Figma mockup (colors, fonts, components, every page in desktop and mobile versions), based on shadcn/ui and the Vercel guidelines.
- **Writing part of the code:** at my request, Claude wrote code that I then read, tested and had explained to me.
- **Finding and fixing bugs:** reviewing my code and my routes.
- **Testing:** a test guide for each account (student, tutor, admin), which I followed completely.

## Parts of the project where its contribution is significant

**Client (Vue)**
- Most of the HTML (templates) and CSS of the pages and components, and the `css/style.css` file.
- Error handling: messages under the fields, error boxes, empty states, 404 page.
- A few components and parts of pages.
- The `js/format.js` and `js/auth.js` files, the navigation guards (`beforeEach`) and the automatic logout when the token expires.

**Server (Express)**
- The translation of the error messages into French.
- The fix for deleting a time slot that has old cancelled or declined bookings.
- The user's name returned at login.
- Error handling.

## What I did myself

- The whole API: routes, database (`schema.sql`, `seed.sql`), validation, authentication.
- The API call functions in `client/src/js/api.js`.
- Setting up the router and the routes.
- Choosing the pages, deciding what to keep simple, and testing every page with every account.
