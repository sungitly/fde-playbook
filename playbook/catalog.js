const catalog = [
  {
    "name": "技术栈与架构",
    "entries": [
      {
        "title": "小团队的私有化应用底座",
        "desc": "客户要求本地部署、团队只有一两个人维护时，先对照 API、后台任务、文件、权限与升级的依赖清单，确定哪些模块值得共用。",
        "sources": [
          {
            "label": "Starter Kit 提案",
            "url": "../FDE-STARTERKIT-V0.1.md"
          },
          {
            "label": "维护边界与部署规划",
            "url": "../FDE-INFRA-PLAN.md"
          }
        ]
      },
      {
        "title": "Vite、Next.js 与后台模板",
        "desc": "准备定前端框架或购买后台模板时，对照路由、表单、许可与实际要做的页面，再用同一组任务试候选。",
        "sources": [
          {
            "label": "框架比较",
            "url": "../research/framework-and-workbench-review.md"
          },
          {
            "label": "模板调研",
            "url": "../research/admin-template-comparison.md"
          }
        ]
      },
      {
        "title": "应用与 Agent 可观测性",
        "desc": "线上任务偶尔卡住、团队难以定位慢在哪一步时，参考把服务调用和模型调用放进同一条追踪链的思路。",
        "sources": [
          {
            "label": "DataBuff 演示",
            "url": "https://weixin.qq.com/sph/AmoXdbiheC"
          }
        ]
      },
      {
        "title": "本地推理引擎",
        "desc": "需要在 Apple Silicon 上离线推理时，用收藏里的专用引擎作为试验候选，实测目标模型的内存占用与延迟。",
        "sources": [
          {
            "label": "DS4 引擎介绍",
            "url": "https://weixin.qq.com/sph/AfoPEOS0zd"
          }
        ]
      }
    ]
  },
  {
    "name": "AI 与知识工程",
    "entries": [
      {
        "title": "Agent Runtime 的对照试验",
        "desc": "决定用现成 Agent 服务还是给自有 UI 接运行时时，按同一任务比较事件、取消、恢复与产物交付。",
        "sources": [
          {
            "label": "运行时调研",
            "url": "../research/agent-runtimes.md"
          },
          {
            "label": "任务合同提案",
            "url": "../FDE-STARTERKIT-V0.1.md"
          }
        ]
      },
      {
        "title": "语义检索与多步检索",
        "desc": "用户搜不到资料，或搜到了却答错口径时，先定位召回与计算问题，再决定试统一索引还是多轮搜索。",
        "sources": [
          {
            "label": "语义检索对比",
            "url": "https://mp.weixin.qq.com/s?__biz=MzkwODMzMDkzMg==&mid=2247484065&idx=1&sn=de3edcc87029e5c0cf00b1c4c2cfd3e8&chksm=c1eff818337630447f933d8fc397f602175120b03fc1eb22fe03f789a52d5ce1cdd5e0d316e7&mpshare=1&scene=1&srcid=1018fv1dCYVgWHz7cmyMsNYT&sharer_shareinfo=c83ab8698dac74039e013e120490db33&sharer_shareinfo_first=c83ab8698dac74039e013e120490db33#rd"
          },
          {
            "label": "txtai 框架",
            "url": "https://weixin.qq.com/sph/ATXbsqx6X5"
          },
          {
            "label": "PipesHub 检索循环",
            "url": "https://www.xiaohongshu.com/discovery/item/6aef0c0c000000001500d766?app_platform=ios&app_version=9.53&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBrKkELKM5MJP6G3MeWZB3WVI1tEdbOIQE6-WN4ViA76I=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1794091720&share_id=e314e5c3b2cd4c5582e1bb2a8d951a08&track_code=6vojD1v7HZc"
          }
        ]
      },
      {
        "title": "本体建模与事实入库",
        "desc": "跨部门对同一个业务词理解不同时，从一个决策任务定义实体、关系与证据，再设计候选事实的审核和更新。",
        "sources": [
          {
            "label": "报价任务拆解",
            "url": "https://www.xiaohongshu.com/discovery/item/6ad2e1fb000000001402debf?app_platform=ios&app_version=9.49.1&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBGWvJlG4hEcdhU12AKkfeyCO76g0sVaHRCVCqy7At00o=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1792383692&share_id=f1c7d2cc30014b0baa1bb125cabbbc22&track_code=91x3WQrqduU"
          },
          {
            "label": "OntoSmith 入库流程",
            "url": "https://www.xiaohongshu.com/discovery/item/6aeca1e70000000015016465?app_platform=ios&app_version=9.53&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBtVfYx793FMmwzk0zTcaNEW2OWhW-iMb0w6mI-eYr7r4=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1793923257&share_id=d75847a70c6740599bbe462e658aedbe&track_code=1LdpYxLypwQ"
          },
          {
            "label": "本体研究索引",
            "url": "https://mp.weixin.qq.com/s?__biz=MzAxMjc3MjkyMg==&mid=2648434873&idx=1&sn=f78eb67184b28cab878971caf8956c9d&chksm=8288fec5d85b377f3ba7002518182149c100c290261c2ffc2b90363a8ffb1b541d443bb17488&mpshare=1&scene=1&srcid=1106xs7uBs8No9WUeueEOjQ2&sharer_shareinfo=daf4fc4f19429a794d6175b49f46dced&sharer_shareinfo_first=daf4fc4f19429a794d6175b49f46dced#rd"
          }
        ]
      },
      {
        "title": "图谱检索与原文引用",
        "desc": "回答需要跨文档串联实体、还要点回证据时，对比子图扩展、原文重排和逐句引用。",
        "sources": [
          {
            "label": "Vector Graph RAG",
            "url": "https://mp.weixin.qq.com/s?__biz=MjM5ODExNDA2MA==&mid=2450021283&idx=1&sn=8a896289a5376ab1020b473365f98632&chksm=b092bf3ee4e77c3627ae47816282ff71e9f2131b2550bf9b5e36e99b543079327f8f758d169f&mpshare=1&scene=1&srcid=1107msj0cr9Cr7PQnYmeEOcG&sharer_shareinfo=07f54f19e731b905e8eafdddadb6bfaf&sharer_shareinfo_first=07f54f19e731b905e8eafdddadb6bfaf#rd"
          },
          {
            "label": "实体与主题图谱",
            "url": "https://www.xiaohongshu.com/discovery/item/6aff3d81000000002903cd54?app_platform=ios&app_version=9.55&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBtLyMr8VjccZS4CvKf-rxb_PCkc0hWTX3J8ij4rDDVkg=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1795216731&share_id=3747d20a43e24ba3935d2245ecca519c&track_code=793FIKaups1"
          },
          {
            "label": "企业知识库示例",
            "url": "https://www.xiaohongshu.com/discovery/item/6b06a0080000000018028d04?app_platform=ios&app_version=9.55&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBPj4q3lmG_ZgeZOYPzgj9O880EzZmBBHo9MgJXy8LCAs=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1795596733&share_id=f713da238a0c4df1b454193b41cd1866&track_code=5qibi6tousu"
          }
        ]
      },
      {
        "title": "专业数据库与模型分工",
        "desc": "设计专利或法律助手时，用这两篇决定哪些事实由专业数据库返回、模型负责哪些解释、专家在哪一步复核。",
        "sources": [
          {
            "label": "知识产权混合架构",
            "url": "https://mp.weixin.qq.com/s?__biz=Mzk2NDg0ODkyOQ==&mid=2247484537&idx=1&sn=f6e7fee0b547b4a7ba975df8fe980e4a&chksm=c5704271cdeb4ce54c14724ee7c8ef0dc0262c1103bafa178111c25111fb418b9c8b4550b1a7&mpshare=1&scene=1&srcid=102874QDQFJXT6f5osnwBmhO&sharer_shareinfo=4f86a154c8ac8d66721013b4e6f0d14e&sharer_shareinfo_first=4f86a154c8ac8d66721013b4e6f0d14e#rd"
          },
          {
            "label": "法律智能体实践",
            "url": "https://mp.weixin.qq.com/s?__biz=MzY5OTM3NzEzMQ==&mid=2247488000&idx=1&sn=178d5856bdb779f8a2117b2908eefb8f&chksm=f58c0f0b1cd8dc8d30dc9f45276bcfcb4cb14508be9de6a965fbb0c2d710366203a85a6efaeb&mpshare=1&scene=1&srcid=1104mYuauOIBapQ9znO2qPNz&sharer_shareinfo=ad4b1bd37656b7a4b90e58957d6e2426&sharer_shareinfo_first=ad4b1bd37656b7a4b90e58957d6e2426#rd"
          }
        ]
      },
      {
        "title": "多代理共享项目记忆",
        "desc": "希望不同 Agent 都能找到同一条项目事实时，参考按文件与行号索引笔记，并区分临时上下文与持久化记录。",
        "sources": [
          {
            "label": "第二大脑图谱",
            "url": "https://weixin.qq.com/sph/A4ez7TRgHW"
          },
          {
            "label": "Agent 数据库讨论",
            "url": "https://mp.weixin.qq.com/s/e59b93IR-W8lEOgQbxaShA"
          }
        ]
      },
      {
        "title": "原型的公开数据源",
        "desc": "看板或分析原型缺少有代表性的输入时，按主题找候选数据集，再检查字段、许可和更新日期。",
        "sources": [
          {
            "label": "公开数据集索引",
            "url": "https://weixin.qq.com/sph/AzPPYZZ13Q"
          }
        ]
      }
    ]
  },
  {
    "name": "UI 与设计系统",
    "entries": [
      {
        "title": "同一后台的四种视觉系统",
        "desc": "业务内容已经确定、团队还在争论视觉方向时，用相同数据切换玻璃、深色、柔和、极简四套设计，观察密度、对比度与层级。",
        "sources": [
          {
            "label": "运行与切换说明",
            "url": "../admin-design-atlas/README.md"
          },
          {
            "label": "视觉规范",
            "url": "../admin-design-atlas/DESIGN.md"
          },
          {
            "label": "原作参考",
            "url": "../admin-design-atlas/research/references.md"
          }
        ]
      },
      {
        "title": "Dashboard 的布局与密度",
        "desc": "首屏铺满同尺寸卡片、重点读不出来时，参考不同布局里的主次、留白和卡片比例。",
        "sources": [
          {
            "label": "六种排版思路",
            "url": "https://weixin.qq.com/sph/AARyx9SKGS"
          },
          {
            "label": "三种视觉方向",
            "url": "https://weixin.qq.com/sph/At2TZGVuJE"
          }
        ]
      },
      {
        "title": "按产品风格找组件库",
        "desc": "设计方向已有共识，要寻找手绘、移动端、AI 界面等组件时，按示例缩小候选，再检查项目需要的交互状态。",
        "sources": [
          {
            "label": "七个组件库",
            "url": "https://www.xiaohongshu.com/discovery/item/6af2aa59000000002a038a15?app_platform=ios&app_version=9.53&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBEv4DQz-CaR7pL72xC7rzE39bKSNDRcNRQNe4LFqBqIQ=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1794289095&share_id=3e17f044a35a4479a0c95290f3301907&track_code=51LJjwsiF7n"
          },
          {
            "label": "React 设计系统收藏",
            "url": "https://weixin.qq.com/sph/A9UFFGfKzY"
          }
        ]
      },
      {
        "title": "行业监控大屏",
        "desc": "需要设计设备或能源监控界面时，参考风电仪表盘如何排发电量、风速和温度，以及科幻面板如何组织站点编号和状态。",
        "sources": [
          {
            "label": "风电仪表盘",
            "url": "https://weixin.qq.com/sph/Ajsin173LD"
          },
          {
            "label": "科幻监控面板",
            "url": "https://weixin.qq.com/sph/AuzhaYZp4R"
          }
        ]
      }
    ]
  },
  {
    "name": "UX 与交互模式",
    "entries": [
      {
        "title": "后台导航与工作区切换",
        "desc": "侧栏越加越长时，按用户是在换工作区、找同级页面还是定位当前位置，选择搜索、切换器或面包屑。",
        "sources": [
          {
            "label": "六种菜单交互",
            "url": "https://weixin.qq.com/sph/AfM1hMNmqJ"
          }
        ]
      },
      {
        "title": "从列表进入详情再返回",
        "desc": "设计后台编辑流程时，参考现有项目的详情抽屉、表单保存、筛选与空态，并按已有验证记录复查主操作。",
        "sources": [
          {
            "label": "交互实现",
            "url": "../admin-design-atlas/src/App.tsx"
          },
          {
            "label": "浏览器验证",
            "url": "../admin-design-atlas/research/verification.md"
          }
        ]
      },
      {
        "title": "把交互需求写成可验收动作",
        "desc": "看板截图已经定了，但开发仍不清楚点哪里、哪些区域要更新时，参考编辑查看稿件进度的例子写动作和状态。",
        "sources": [
          {
            "label": "编辑看板交互拆解",
            "url": "https://weixin.qq.com/sph/AI5HPx2gMw"
          }
        ]
      },
      {
        "title": "保留人工判断的 AI 推荐",
        "desc": "设计选片、审核或候选排序时，参考如何同时展示建议和理由，让用户保留最后选择。",
        "sources": [
          {
            "label": "PickSnap 选片",
            "url": "https://www.xiaohongshu.com/discovery/item/6ad8d7070000000025005945?app_platform=ios&app_version=9.53&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBzBn_Syn7Qc9BqVnBkLcSr2G7ghLdUmhpCXdxsJOAJdY=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1794148210&share_id=2c1a363b30604a15905ce5a8b4dd1092&track_code=99VlX05c1W3"
          }
        ]
      },
      {
        "title": "多素材筛选与组合",
        "desc": "用户要反复在不同素材库间切换时，参考如何把姿势、服装、人像放进同一个工作台，再组合选中的参考。",
        "sources": [
          {
            "label": "AI Pose Gallery 工作台",
            "url": "https://weixin.qq.com/sph/AZYCarbt23"
          }
        ]
      }
    ]
  },
  {
    "name": "动效与多媒体",
    "entries": [
      {
        "title": "界面动效的触发与反馈",
        "desc": "设计滚动、点击、悬停或加载效果时，用示例对齐触发动作、运动元素和终止状态，再写给开发或 Agent。",
        "sources": [
          {
            "label": "网页动效示例",
            "url": "https://weixin.qq.com/sph/AEKopH6F0D"
          },
          {
            "label": "AI 界面反馈",
            "url": "https://weixin.qq.com/sph/Aubakp9B3L"
          },
          {
            "label": "动效描述",
            "url": "https://weixin.qq.com/sph/AS1Bdq1ZCp"
          }
        ]
      },
      {
        "title": "给原型挑可复用的动画",
        "desc": "需要快速尝试加载指示器、波形或网站转场时，从演示里挑具体效果，再确认组件能否接入当前页面。",
        "sources": [
          {
            "label": "微交互组件演示",
            "url": "https://weixin.qq.com/sph/AbQtrBkkGq"
          },
          {
            "label": "动效参考 MCP",
            "url": "https://weixin.qq.com/sph/AYGPqpNyVO"
          }
        ]
      },
      {
        "title": "用代码制作动态图形",
        "desc": "要做可反复改文案、控制节奏的短片时，看 Remotion 演示，再用短时长的命题练习比较分镜效果。",
        "sources": [
          {
            "label": "Remotion 示例",
            "url": "https://weixin.qq.com/sph/AK4O3eeaJe"
          },
          {
            "label": "十五秒动效命题",
            "url": "https://weixin.qq.com/sph/A9yUzGwPLW"
          }
        ]
      },
      {
        "title": "从知识点到配音短片",
        "desc": "要把技术分享做成带字幕的 MP4 时，参考选题、查证、旁白、分镜与渲染的交接顺序。",
        "sources": [
          {
            "label": "vibe-knowledge",
            "url": "https://weixin.qq.com/sph/AWVCDybhLL"
          },
          {
            "label": "html-explainer",
            "url": "https://weixin.qq.com/sph/AicX0NqZ6c"
          }
        ]
      },
      {
        "title": "视频配音与本地语音工具",
        "desc": "制作产品演示，需要在本地处理、多人对白和旁白音色之间取舍时，比较两种工作台的操作流程。",
        "sources": [
          {
            "label": "VoiceStudio",
            "url": "https://weixin.qq.com/sph/An23XtRfK2"
          },
          {
            "label": "ElevenLabs 演示",
            "url": "https://weixin.qq.com/sph/AGibjkw1ci"
          }
        ]
      },
      {
        "title": "交互式 3D 讲解",
        "desc": "静态插图难以解释物理变量怎么相互影响时，参考把课本概念做成可操作场景的演示。",
        "sources": [
          {
            "label": "物理课本 3D 示例",
            "url": "https://weixin.qq.com/sph/AqWlPO7c9L"
          }
        ]
      }
    ]
  },
  {
    "name": "数据可视化与信息设计",
    "entries": [
      {
        "title": "按分析任务选图表库",
        "desc": "看板需要同时支持常规统计、热力图、缩放标注或定制图形时，按最难实现的图先做技术试样。",
        "sources": [
          {
            "label": "看板图表库拆解",
            "url": "https://weixin.qq.com/sph/AEEQ2jL4CO"
          }
        ]
      },
      {
        "title": "用桑基图表达流向",
        "desc": "讲用户路径、流量分配或转化流失时，先检查能否定义来源、去向和数量，再参考工具清单出图。",
        "sources": [
          {
            "label": "桑基图形式与工具",
            "url": "https://www.xiaohongshu.com/discovery/item/69e7a3d000000000200389bf?app_platform=ios&app_version=9.51.1&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBl9alTwLUNSsykfhmWuiixrKlFSjkgHVlWkeufdUPYSE=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1792800724&share_id=f9b4de06fb2e4393beeb8f6a238c9003&track_code=5xewrIRgubT"
          }
        ]
      },
      {
        "title": "长文与汇报的信息图",
        "desc": "要把一段论证压成一页图时，先提取关系或顺序，再从模板选图形，用对齐与间距安排阅读顺序。",
        "sources": [
          {
            "label": "Infographic 引擎",
            "url": "https://www.xiaohongshu.com/discovery/item/6a6fd82c0000000027023bb4?app_platform=ios&app_version=9.51.1&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBrWag3R12cvu1tFwHKv0sWO1zu7ym_j7giwDx79dawms=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1792800695&share_id=b2ce9faf369a4f63a512f5b135a03552&track_code=AtiJxvQwgC5"
          },
          {
            "label": "信息图形式清单",
            "url": "https://www.xiaohongshu.com/discovery/item/67beb01a000000002602f48b?app_platform=ios&app_version=9.51.1&share_from_user_hidden=true&xsec_source=app_share&type=normal¬eAttributes=goods&xsec_token=CBDSQJ6K6BfTVSOz4LEJoa4BDsD8a7MlY9oMHgG-OKVUQ=&author_share=1&back_chain_id=goods_note_share&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1792800674&share_id=ca9198d7ea2049f79075ff39fa687f44&track_code=457lfXgnz3k"
          },
          {
            "label": "咨询汇报版式",
            "url": "https://www.xiaohongshu.com/discovery/item/6a93bbdb000000001803cf59?app_platform=ios&app_version=9.51.1&share_from_user_hidden=true&xsec_source=app_share&type=normal¬eAttributes=goods&xsec_token=CBFAEBQlSCBswjM2qVQa4-7xWPvQX9bTynLvLIC7VAM-k=&author_share=1&back_chain_id=goods_note_share&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1792800584&share_id=64129d1e750d4728b72914b1a773fb84&track_code=234VBABliiR"
          }
        ]
      },
      {
        "title": "科研绘图与专利报告配图",
        "desc": "为技术报告选图时，按要说明的是数量变化、结构关系还是流程机制，分别寻找统计图、图谱或示意图模板。",
        "sources": [
          {
            "label": "科研绘图 Skill",
            "url": "https://weixin.qq.com/sph/A8ayV8SPz0"
          },
          {
            "label": "专利报告配图",
            "url": "https://mp.weixin.qq.com/s?__biz=Mzk2NDg0ODkyOQ==&mid=2247484681&idx=1&sn=4c6e74990f94ca4a8cbe484d6ad194ed&chksm=c5b33a6e7e080aa9826948b8360ae281110cd8ca43c2f957ad6142c6a6f782cc4bfc2ff58724&mpshare=1&scene=1&srcid=1126kB8L6ZheqlRQizJrY2qp&sharer_shareinfo=2aadb8fec810bad4ea3933dc08496faf&sharer_shareinfo_first=2aadb8fec810bad4ea3933dc08496faf#rd"
          }
        ]
      },
      {
        "title": "交互式数据整理与出图",
        "desc": "分析人员需要边清洗、关联数据边改图时，参考 Data Formulator 如何把自然语言、拖拽和数据转换串起来。",
        "sources": [
          {
            "label": "Data Formulator 案例",
            "url": "https://www.xiaohongshu.com/discovery/item/699bc4f5000000000a02d13a?app_platform=ios&app_version=9.51&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CB8jrEd8BZKQteNGRJm0L40Z4UsoVOg5dVLXjSc3w5xlw=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1792656146&share_id=baa61fe0281a48429f99ee0a72b73891&track_code=98SzfNicnPP"
          }
        ]
      }
    ]
  },
  {
    "name": "Vibe 开发工作流",
    "entries": [
      {
        "title": "给编码 Agent 写项目约定",
        "desc": "发现 Agent 经常猜需求、改动过大时，参考怎样压缩仓库规则，明确假设、执行范围与验收动作。",
        "sources": [
          {
            "label": "CLAUDE.md 示例",
            "url": "https://weixin.qq.com/sph/AXJGuH3K7R"
          },
          {
            "label": "Harness 实践",
            "url": "https://mp.weixin.qq.com/s?__biz=MzIyNjM2MzQyNg==&mid=2247730045&idx=1&sn=2580121ff467f292a96a18d7ea42b245&chksm=e9c3305be3680a945e2ac4b87c259a70a8ca0656d9f4d2807d170e2f74f29018c4c6dda649ce&mpshare=1&scene=1&srcid=1114O4xxnfs1IDA7oHJPexMM&sharer_shareinfo=a3dc30c3844d5f8b404bba37f7ae48d3&sharer_shareinfo_first=a3dc30c3844d5f8b404bba37f7ae48d3#rd"
          }
        ]
      },
      {
        "title": "Skill 的效果评测",
        "desc": "改过提示词却说不清质量是否提升时，用相同输入做 A/B 比较，把失败案例保留下来回归。",
        "sources": [
          {
            "label": "Skill-Up 评测笔记",
            "url": "https://www.xiaohongshu.com/discovery/item/6adca349000000002a0129de?app_platform=ios&app_version=9.51.1&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBZWRr1DZ0B0M5urGtMpJOFFxAGLeN1mnFAJScFWlP9IA=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1792892296&share_id=3d349a7e54e74eedb1caaab884e1c245&track_code=1q3fSER3dQd"
          }
        ]
      },
      {
        "title": "上下文独立的设计评审",
        "desc": "开发前需要找出规格中的隐含假设时，让熟悉项目的 Agent 起草，再交给只拿到规格和参考资料的评审方。",
        "sources": [
          {
            "label": "设计评审工作流",
            "url": "https://weixin.qq.com/sph/AAVMtUMIUE"
          }
        ]
      },
      {
        "title": "用业务任务验收候选方案",
        "desc": "框架评审停在功能清单时，挑一个代表性业务流程，让候选方案跑同一组输入，并记录验收结果。",
        "sources": [
          {
            "label": "对照用例",
            "url": "../research/acceptance-cases.md"
          },
          {
            "label": "项目实践迁移",
            "url": "../research/modern-web-guidance.md"
          }
        ]
      },
      {
        "title": "长任务与托管 Agent",
        "desc": "要让任务跨会话持续运行时，参考托管 Agent 教程梳理运行环境，再借后台科研实验案例列出需要人介入的节点。",
        "sources": [
          {
            "label": "托管 Agent 教程线索",
            "url": "https://weixin.qq.com/sph/AqUcqHukIK"
          },
          {
            "label": "科研自动化演示",
            "url": "https://weixin.qq.com/sph/A7LddqOIrN"
          }
        ]
      }
    ]
  },
  {
    "name": "产品与场景案例",
    "entries": [
      {
        "title": "专利检索与专家核稿",
        "desc": "规划知识产权产品时，对照检索任务与核稿任务各自的输入、产物和专家复核点，划定第一版功能边界。",
        "sources": [
          {
            "label": "AutoPat 检索案例",
            "url": "https://mp.weixin.qq.com/s?__biz=Mzk2NDg0ODkyOQ==&mid=2247484682&idx=1&sn=c50601642a27a35a4f171b84c0c448a4&chksm=c557c799f6f218486a4fe5c28e932f8199eff3b11a3ee7e931db45302b8a77d0748cc190b829&mpshare=1&scene=1&srcid=11260XXNywpIBoO0RbbNXqjs&sharer_shareinfo=2f9a573ac768a0ac5ed8dbf9bef2a15e&sharer_shareinfo_first=2f9a573ac768a0ac5ed8dbf9bef2a15e#rd"
          },
          {
            "label": "专利核稿 Skill",
            "url": "https://mp.weixin.qq.com/s/0lNSHJHNIGlt3S7_fXKjxQ"
          },
          {
            "label": "IP 行业试点访谈",
            "url": "https://mp.weixin.qq.com/s?__biz=Mzk2NDg0ODkyOQ==&mid=2247484568&idx=1&sn=a060dfd7ec6520f3977ef166ca0ae941&chksm=c53d210939cb13ee9e567ef0b611ee034eb5ddab1f2894c1ac44b2e0ab62ffca549f4bf4b3e6&mpshare=1&scene=1&srcid=1106LJdNFjWWC1Dqwgpv7SyV&sharer_shareinfo=c03c3cd373b1c508108dbc9dfaa6a6a4&sharer_shareinfo_first=c03c3cd373b1c508108dbc9dfaa6a6a4#rd"
          }
        ]
      },
      {
        "title": "用论文和专利发现客户",
        "desc": "探索技术转移或销售线索产品时，参考 Lupa 如何把研究成果、资金和合作关系用作匹配线索。",
        "sources": [
          {
            "label": "Lupa 产品案例",
            "url": "https://mp.weixin.qq.com/s?__biz=Mzk2NDg0ODkyOQ==&mid=2247484567&idx=1&sn=9628807f5b33acec5d5ca9e5cb542f6e&chksm=c58752afb9ae7152e95e38263b33dcc84107813385373202a91e8b2f16a056dc596565397998&mpshare=1&scene=1&srcid=1105QuflyYWopywbcdo3bAYy&sharer_shareinfo=b9d7d363a759e35913464099e6c9c4fc&sharer_shareinfo_first=b9d7d363a759e35913464099e6c9c4fc#rd"
          }
        ]
      },
      {
        "title": "科研人员的 AI 工作台",
        "desc": "构思研究项目空间时，从演示里观察数据库、计算工具与分析任务如何集中到一处。两份收藏都是产品介绍片段。",
        "sources": [
          {
            "label": "十月演示",
            "url": "https://weixin.qq.com/sph/AgbWIPWNKt"
          },
          {
            "label": "十一月演示",
            "url": "https://weixin.qq.com/sph/AgMvVlhE4N"
          }
        ]
      },
      {
        "title": "可浏览的个人知识站",
        "desc": "已有 Obsidian 内容，要决定如何让别人逛时，对照知识图谱网站和城市式浏览构想，比较读者找到原文的路径。",
        "sources": [
          {
            "label": "Qoder 知识站",
            "url": "https://www.xiaohongshu.com/discovery/item/6abccd8d0000000014000ef1?app_platform=ios&app_version=9.54.2&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBKYizmJ7jxfk3FnxBQ6_6Tg50T7fwbBcz7D5W0Nz09-E=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1794693297&share_id=85784a8d419f41898242c9717d0e108e&track_code=OHCjEH9ybg"
          },
          {
            "label": "TALOS 城市构想",
            "url": "https://www.xiaohongshu.com/discovery/item/6acb3472000000001203f570?app_platform=ios&app_version=9.49.1&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CB1_no0y8JVH6aayihji00cSzBqn_MADISgFAuFJ0Y-6E=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1791711601&share_id=87dd2345aa824280a98fba762c7bb486&track_code=5mlmPxmTjgo"
          }
        ]
      },
      {
        "title": "持续更新的摄影集",
        "desc": "作品集会长期增加内容时，参考按系列、旅行与地图组织照片，以及把选片工作与发布流程分开。",
        "sources": [
          {
            "label": "摄影集改版记录",
            "url": "https://www.xiaohongshu.com/discovery/item/6af0452d0000000010010183?app_platform=ios&app_version=9.53&share_from_user_hidden=true&xsec_source=app_share&type=normal&xsec_token=CBFOVyv_g7zzLw1KGony6kmvYmB_MognLb3-tXCFvqbOw=&author_share=1&xhsshare=WeixinSession&shareRedId=ODkzMDNKNU42NzUyOTgwNjc1OTdINTdM&apptime=1794133331&share_id=2fa4e4928f8b4b47a7c64c83d0b872ff&track_code=1hBAvNv8WMk"
          }
        ]
      }
    ]
  }
];
