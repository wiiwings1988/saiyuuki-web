# 来源与范围

运行库：ps-recomp，commit `7dbff20aa0b416f7ab42753cc392ee125e567b3d`。
上游源码：https://github.com/plaught-armor/ps-recomp/tree/7dbff20aa0b416f7ab42753cc392ee125e567b3d
原项目许可证见 LICENSE。网页适配文件保留了原文件的来源注释。

`source/game` 为本次可读重编译入口与生成代码，`scripts/build-core.sh` 可重建 WebAssembly。
编译器为 Odin dev-2026-10；构建时只保留诊断文件名，不嵌入本机完整目录。

游戏原作、美术与角色属于原权利人。本项目是非官方 Web 移植与汉化研究，非官方发行版。
本次更新在 `docs/readable/disc` 提供日版 Rev 1 原始镜像的分块数据。运行核心包含原游戏重编译逻辑，中文差分包含译文、字库和界面资源修改。
GPL 许可证适用于相应运行库代码，不意味着原游戏镜像和美术因此被重新授权。
