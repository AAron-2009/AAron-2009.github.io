# 月球生态农场

这是一个面向 GitHub Pages 的静态网站项目，用于展示月球生态农场科研方案。

## 本地预览

当前页面入口是 `index.html`。建议用本地服务预览，这样研究日志可以正常从 `data/research-log.json` 载入。

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

打开：

```text
http://127.0.0.1:4173/
```

## 每日更新

每天把新的研究进展追加到 `data/research-log.json` 的 `entries` 数组中即可。

## 互动计算器

网站包含一个太阳能板面积估算器。计算核心在 `solar-calculator.js`，默认按 50 平方米生态舱、8 小时太阳发电、16 小时储能维持、85% 电池往返效率估算。后续如果要改房间面积、太阳能板效率或电池效率，优先改这个文件里的 `DEFAULT_SOLAR_ASSUMPTIONS`。

## 图片来源

页面中的月面、地出和极区阴影图片来自 NASA Image and Video Library，并以本地副本形式保存在 `assets` 目录中。

## GitHub Pages

仓库建议命名为：

```text
AAron-2009.github.io
```

把本目录下的网页文件推送到仓库根目录后，即可作为 GitHub Pages 用户主页发布。
