# Fonts

Served from fizzl.eu itself, so pages make no request to Google. SIL Open Font License 1.1 (`OFL-*.txt`).

- **Lexend** (text): `lexend-latin-wght-normal.woff2`, the variable latin file from `@fontsource-variable/lexend`.
- **Unbounded** (headings): `unbounded-latin-<weight>-normal.woff2`, static weights 400–900 made from the variable latin file of `@fontsource-variable/unbounded` with fontTools, overlapping contours merged:

  ```python
  from fontTools.ttLib import TTFont
  from fontTools.varLib import instancer
  for w in (400, 500, 600, 700, 800, 900):
      font = instancer.instantiateVariableFont(TTFont("unbounded-latin-wght-normal.woff2"), {"wght": w}, overlap=instancer.OverlapMode.REMOVE)
      font.flavor = "woff2"
      font.save(f"unbounded-latin-{w}-normal.woff2")
  ```

  The variable file keeps the overlaps, so outlined text (`-webkit-text-stroke`) showed the inner shapes too. Merged, only the outer edge is drawn. Needs `pip install fonttools skia-pathops brotli`.
