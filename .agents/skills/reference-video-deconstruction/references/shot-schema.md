# 分镜记录约定

时间单位为秒，区间为 [start,end)，同时记录源帧率或时间戳。可变帧率素材以实际时间戳为准。相机和对象坐标需注明坐标系、单位；没有原工程时使用画面归一化坐标并标为推断。

每镜记录：id、start、end、transition、description、frames、camera、composition、lighting、materials、motion、effects、text、audio_cues、implementation、evidence、unknowns、acceptance。复制 [模板](../assets/shot-template.json) 后按镜填充；frames 引用提帧清单的文件名和时间。动作逐对象写起终状态、时段、曲线和依赖；不确定时写 null。

整片 STYLE.md 记录不随主体变化的规则、色板、材质家族、光影、镜头与运动语言。镜头差异留在分镜，不把偶然画面写成永久风格。复用代码与素材另列路径、许可和版本。验收须同时看关键帧和连续播放。
