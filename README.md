# yilongchen.com

Personal academic homepage of **Yilong Chen (陈一龙)**, built with GitHub Pages + Jekyll.

## How to update content

| What | File(s) |
| --- | --- |
| Home page (bio, interests, education, work) | `index.md` (中文) · `en/index.md` (English): edit the front matter fields and the paragraph below it |
| Publications | `cn/publications.md` · `en/publications.md`: add a line `- ...` under the year heading `### 2026` |
| Fundings | `cn/fundings.md` · `en/fundings.md`: keep the existing line format so the cards/timeline can read it |
| Patents & software copyrights | `cn/patents.md` · `en/patents.md` |
| Awards | `cn/awards.md` · `en/awards.md` |
| Email, ORCID, Scholar, analytics ID | `_config.yml` |

The numbers on the home page (publications, patents, software, projects) are counted automatically from these files.

Fundings line formats:

- 中文：`- 资助机构 · 项目类别《项目名称》(项目编号)，经费，2024.07-2026.06`
- English: `- 2024.07-2026.06: Project title, Funded with ￥500,000 by SCST (Grant No. 2024YFFK0061)`

## Structure

- `_layouts/` — `default` (shell), `home` (home page), `page` (inner pages)
- `_includes/` — head, navigation, footer, social links, SVG icons
- `_data/i18n.yml` — interface text in Chinese and English
- `assets/css/site.css`, `assets/js/site.js` — styles and interactions (no external libraries)

© Yilong Chen. Code under the MIT License.
