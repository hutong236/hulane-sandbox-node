# 沙箱约定（hulane-sandbox-node）

- 本仓库是 Hulane OpenCode 的一次性测试沙箱，任何内容都可以重置或重建，不要放真实业务代码、密钥或个人数据。
- 每个提交保持 `npm test`、`npm run lint`、`npm run build` 通过；PR Checks（`Hulane PR Checks / verify`）必须绿。
- `main` 为默认分支；合并演练走短分支，不直接推 `main`。
- 复位：删除本地目录与 GitHub 仓库后，按 hulane-opencode `docs/05-测试基线与测试项目.md` 的命令重建。
