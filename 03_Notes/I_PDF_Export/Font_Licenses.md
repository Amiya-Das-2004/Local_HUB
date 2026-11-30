# Fonts embedded for PDF export

`01_PDF_Font_Data.js` holds these fonts (Latin subset, WOFF2, base64). All may be redistributed;
their licences require these notices to travel with them.

| Look | Font | Source | Licence |
| :--- | :--- | :--- | :--- |
| Default LaTeX (`\usepackage{lmodern}`) | Latin Modern Roman 10, 2.005 (regular, bold, italic, bold italic) | Debian `fonts-lmodern` 2.005-1 (`lmroman10-*.otf`) | GUST Font License |
| Code (all looks) | Latin Modern Mono 10 (regular) | Debian `fonts-lmodern` 2.005-1 (`lmmono10-regular.otf`) | GUST Font License |
| Times (`\usepackage{newtxtext,newtxmath}`) | TeX Gyre Termes 2.004 | Debian `fonts-texgyre` 20180621-6 | GUST Font License |
| Palatino (`\usepackage{newpxtext,newpxmath}`) | TeX Gyre Pagella | Debian `fonts-texgyre` 20180621-6 | GUST Font License |
| Libertinus (`\usepackage{libertinus}`) | Libertinus Serif | npm `@fontsource/libertinus-serif` 5.3.0 (latin files) | SIL Open Font License 1.1 |
| Charter (`\usepackage[charter]{mathdesign}`) | Bitstream Charter | npm `charter-webfont` 4.1.0 | Bitstream Charter licence (below) |

**Copyright notices**
- Latin Modern: © 2003, 2009 B. Jackowski and J. M. Nowacki (on behalf of TeX users groups).
- TeX Gyre Termes: © 2006, 2009 for TeX Gyre extensions by B. Jackowski and J.M. Nowacki (on behalf of TeX users groups).
- TeX Gyre Pagella: © 2006–2018 for TeX Gyre extensions by B. Jackowski, J.M. Nowacki, et al. (on behalf of TeX users groups).
- Libertinus Serif: © The Libertinus Project Authors (based on Linux Libertine © Philipp H. Poll).
- Charter: © 1989–1992 Bitstream Inc., Cambridge, MA.

**Licences**
- GUST Font License: https://tug.org/fonts/licenses/GUST-FONT-LICENSE.txt (an LPPL-based free licence; the fonts here are unmodified apart from subsetting/conversion, and keep their original names).
- SIL Open Font License 1.1: https://openfontlicense.org/open-font-license-official-text/
- Bitstream Charter: "You are hereby granted permission under all Bitstream propriety rights to use, copy, modify, sublicense, sell, and redistribute the 4 Bitstream Charter (r) Type 1 outline fonts and the 4 Courier Type 1 outline fonts for any purpose and without restriction; provided, that this notice is left intact on all copies of such fonts and that Bitstream's trademark is acknowledged as shown below on all unmodified copies of the 4 Charter Type 1 fonts. BITSTREAM CHARTER is a registered trademark of Bitstream Inc."

## How `01_PDF_Font_Data.js` was generated

1. `apt-get download fonts-lmodern fonts-texgyre`, `npm pack @fontsource/libertinus-serif charter-webfont`.
2. For every face, with fontTools 4.69 (`pip install fonttools brotli`):
   `pyftsubset <font> --unicodes="U+0000-024F,U+0300-036F,U+2000-206F,U+2070-209F,U+20AC,U+2122,U+2190-2193,U+2212,U+FB00-FB06" --layout-features='kern,liga,clig,onum,lnum,tnum,smcp' --flavor=woff2`
   (Latin Modern Mono: same without layout features).
3. Base64 each WOFF2 into `PDF_FONT_DATA[<look>][regular|bold|italic|bolditalic]` (`lmmono.regular`).
