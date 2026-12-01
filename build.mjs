import { build } from "esbuild";
import { readFileSync, writeFileSync } from "fs";
const r = await build({ entryPoints: ["src/App.jsx"], bundle: true, minify: true, write: false, format: "iife", target: "es2020", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning" });
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const css = readFileSync("src/styles.css", "utf8");
const html = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#C4532F">
<title>Crous'Tillante</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${css}</style></head>
<body><div id="root"><p style="padding:40px;text-align:center;font-family:sans-serif">Chargement de Crous'Tillante…</p></div>
<script>${js}</script></body></html>`;
writeFileSync("dist.html", html);
console.log("ok", (html.length / 1024).toFixed(0) + " KB");
