import { JSDOM, VirtualConsole } from "jsdom";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const frontendRoot = path.resolve(import.meta.dirname, "..");
const backendRoot = path.resolve(frontendRoot, "../cinebook-backend");
if (!fs.existsSync(path.join(backendRoot, "app.js"))) {
  throw Error(
    "Expected sibling cinebook-backend directory at " + backendRoot,
  );
}
process.chdir(frontendRoot);
const mod = (p) => import(pathToFileURL(path.join(backendRoot, p)));
process.env.NODE_ENV = "test";
process.env.DB_PATH = ":memory:";
process.env.JWT_SECRET = "a-secure-test-key-for-the-rendered-app";
const { app } = await mod("app.js"),
  { seed } = await mod("database/seed.js"),
  { request } = await mod("tests/transport.js");
await seed();
const vc = new VirtualConsole();
let errors = [];
vc.on("jsdomError", (e) => errors.push(e.message));
vc.on("error", (e) => errors.push(String(e)));
const dom = new JSDOM('<div id="root"></div>', {
  url: "http://localhost:5173",
  runScripts: "outside-only",
  pretendToBeVisual: true,
  virtualConsole: vc,
});
const w = dom.window,
  d = w.document;
w.matchMedia = () => ({
  matches: false,
  addListener() {},
  removeListener() {},
  addEventListener() {},
  removeEventListener() {},
});
w.scrollTo = () => {};
w.Element.prototype.scrollIntoView = () => {};
w.confirm = () => true;
w.fetch = () => Promise.reject(Error("Unexpected fetch"));
w.TextEncoder = TextEncoder;
w.TextDecoder = TextDecoder;
w.XMLHttpRequest = class {
  headers = {};
  onloadend = null;
  open(method, url) {
    this.method = method;
    this.url = new URL(url, w.location.href);
  }
  setRequestHeader(k, v) {
    this.headers[k.toLowerCase()] = v;
  }
  getAllResponseHeaders() {
    return "content-type: application/json\r\n";
  }
  addEventListener() {}
  async send(body) {
    const r = await request(
      app,
      this.method,
      this.url.pathname,
      body ? JSON.parse(body) : undefined,
      this.headers.authorization?.slice(7),
    );
    this.status = r.status;
    this.responseText = JSON.stringify(r.body);
    this.readyState = 4;
    this.onloadend?.();
  }
};
const distAssetsDir = path.join(frontendRoot, "dist/assets");
const bundle = fs
  .readdirSync(distAssetsDir)
  .find((n) => n.endsWith(".js"));
w.eval(fs.readFileSync(path.join(distAssetsDir, bundle), "utf8"));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function wait(fn, msg) {
  for (let i = 0; i < 100; i++) {
    const r = fn();
    if (r) return r;
    await pause(25);
  }
  throw Error(
    msg + " " + d.body.textContent.slice(-400) + " " + errors.join("; "),
  );
}
async function click(label, selector = "button,a") {
  const el = await wait(
    () =>
      [...d.querySelectorAll(selector)].find(
        (e) => e.textContent.trim() === label && !e.disabled,
      ),
    "missing " + label,
  );
  el.click();
  await pause(30);
}
async function go(p) {
  w.history.pushState({}, "", p);
  w.dispatchEvent(new w.PopStateEvent("popstate"));
  await pause(50);
}
function fill(name, val) {
  const input = d.querySelector('[name="' + name + '"]');
  input.value = val;
  input.dispatchEvent(new w.Event("input", { bubbles: true }));
}
await wait(() => d.querySelectorAll(".film").length >= 10, "home");
fill("q", "  dUnE  ");
d.querySelector(".search").dispatchEvent(
  new w.Event("submit", { bubbles: true, cancelable: true }),
);
await wait(
  () =>
    w.location.pathname === "/movies" &&
    d.querySelectorAll(".film").length === 1,
  "movie search",
);
assert.equal(d.querySelector(".film h3").textContent, "Dune: Part Two");
await click("Comedy", ".chips button");
await wait(() => d.querySelector(".empty"), "genre filter empty state");
await go("/register");
fill("name", "Browser Guest");
fill("email", "browser@example.com");
fill("password", "Browser@123");
fill("confirm", "Browser@123");
await click("Create account", "button");
await wait(
  () => d.querySelector("h1")?.textContent === "Welcome back",
  "register",
);
fill("email", "browser@example.com");
fill("password", "Browser@123");
await click("Sign in", "button");
await wait(() => w.location.pathname === "/movies", "sign in");
await wait(() => d.querySelector(".film a"), "movies after sign in");
d.querySelector(".film a").click();
await wait(() => d.querySelector("#shows .panel button"), "showtimes");
d.querySelector("#shows .panel button").click();
await click("Book tickets", "#shows a");
await click("A1");
await click("D2");
await click("Continue to summary");
await click("Confirm booking");
await wait(() => d.querySelector(".stub img"), "QR code");
await click("My bookings", ".workflow a");
await click("Cancel booking");
await click("Cancelled");
await wait(() => d.querySelector(".showInfo"), "cancelled history");
await go("/login");
fill("email", "admin@cinebook.com");
fill("password", "Admin@123");
await click("Sign in", "button");
await wait(
  () => d.querySelectorAll(".stats article").length === 6,
  "dashboard",
);
for (const s of ["movies", "shows", "bookings", "users"]) {
  await go("/admin/" + s);
  await wait(() => d.querySelector("tbody tr"), "manage " + s);
}
// Exercise controlled React editor fields through their native input events.
function changeField(label, value) {
  const field = [...d.querySelectorAll(".fields label")]
    .find((l) => l.firstChild.textContent.trim() === label)
    ?.querySelector("input,select");
  assert.ok(field, label);
  const proto =
    field.tagName === "SELECT"
      ? w.HTMLSelectElement.prototype
      : w.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(field, value);
  field.dispatchEvent(
    new w.Event(field.tagName === "SELECT" ? "change" : "input", {
      bubbles: true,
    }),
  );
}
async function rowAction(text, action) {
  const row = await wait(
    () =>
      [...d.querySelectorAll("tbody tr")].find((r) =>
        r.textContent.includes(text),
      ),
    "row " + text,
  );
  [...row.querySelectorAll("button")]
    .find((b) => b.textContent === action)
    .click();
  await pause(60);
}
await go("/admin/movies");
await click("Add movie");
for (const [label, value] of Object.entries({
  title: "Festival Premiere",
  description: "A festival feature.",
  genre: "Drama",
  language: "Hindi",
  cast: "Ensemble",
  "release date": "2020-01-01",
}))
  changeField(label, value);
await click("Save changes");
await rowAction("Festival Premiere", "Edit");
changeField("title", "Revised Film");
await click("Save changes");
await go("/admin/shows");
await click("Add show");
const option = await wait(
  () =>
    [...d.querySelectorAll(".fields option")].find(
      (o) => o.textContent === "Revised Film",
    ),
  "film option",
);
changeField("Movie", option.value);
changeField("screen", "50");
changeField(
  "show date",
  new Date(Date.now() + 9 * 86400000).toISOString().slice(0, 10),
);
changeField("show time", "10:00");
await click("Save changes");
await rowAction("Revised Film", "Edit");
changeField("show time", "11:00");
await click("Save changes");
await rowAction("Revised Film", "Delete");
await go("/admin/movies");
await rowAction("Revised Film", "Delete");
await click("Log out", ".admin aside button");
await wait(() => w.location.pathname === "/login", "logout");
assert.equal(w.sessionStorage.getItem("cinebook-token"), null);
assert.deepEqual(errors, []);
console.log(
  "PASS: customer booking and cancellation, QR ticket, admin movie/show CRUD, all admin tables, logout; no DOM runtime errors.",
);
w.close();
