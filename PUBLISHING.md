# 公开发布流程

本仓是公开接入资料的**唯一出处**：商家后台下载的包、文档中心、Skill 下载，都由这里产出。

## 版本

- 版本：`MANIFEST.json` 的 `version`（语义化版本）；
- 日期：`MANIFEST.json` 的 `date`；
- 内容指纹：`MANIFEST.json` 的 `contentHash`（所有文件按路径排序后拼接的 SHA256）；
- 逐文件校验：每个文件在 `files` 表中记录 `sha256` 与 `bytes`。

## 发布步骤

1. 修改正文后更新 `releases/release-notes.json`：日期、标题、是否需要重新对接、影响的文档与 Skill；
2. 同步更新 `docs/10-changelog.md`；
3. 重新生成 `MANIFEST.json`（重新计算逐文件 hash 与 contentHash）；
4. 本地自检：`node examples/node/sign.js` 四语言对照；`node demo/h5-cashier/smoke.js` 冒烟；
5. 提交并打 tag：`git tag v<version>`；
6. 后台下载包从本仓对应 tag 导出，确保与公开版本一致。

## 文件命名

- 文档：`docs/NN-英文名.md`，编号与 README 目录一致；
- 示例：`examples/<语言>/`，入口 README 说明 golden 对照值；
- 公告：`releases/release-notes.json` 按时间倒序，禁止散落在各文档里。

## 红线

- 私钥、商户 key、Bearer Key、真实订单数据**不得进入本仓**；
- 文档里的示例凭证一律用占位符（`1000` / `your_key` / `<MD5>`）；
- 费率、限额、到账时效不写死绝对数字，注明以每单响应与后台为准。
