# 拆片工作流：输入、字段、产物与复测

## 0. 输入与基准
输入获授权原片、可用原工程、用户要求。确认来源、许可、版本和限制。原片始终是对照基准，不把重建版当原片。先连续观看并读取媒体信息。

原片不超过 30 秒用全长；超过 30 秒扫描全片，选最复杂的连续 30 秒，记录候选、理由和原片起止时间。复杂度看镜头、动作、遮挡、光影、材质、特效和文字变化，不默认开头。

## 1. 首轮拆哪些参数
以下为首轮字段目录，共 140 项起点；按镜头、对象、材质槽填写适用项。字段可按原片增加，不强迫每个镜头使用全部字段。详细空白结构在 templates/parameters.json。

| 类别 | 字段 ID 和单位/形式 |
|---|---|
| 媒体与输出 | media.duration（s）、media.width（px）、media.height（px）、media.frame_rate（fps）、media.time_base（ratio）、media.aspect（ratio）、media.color_space（name）、media.audio_streams（count） |
| 画风与视觉语言 | identity.style_name（text）、identity.medium（2D/2.5D/3D/mixed）、identity.visual_anchors（list）、identity.shape_language（text）、identity.edge_style（text）、identity.detail_density（text）、identity.anti_patterns（list） |
| 色彩 | color.palette_hex（hex[]）、color.color_roles（map）、color.sample_regions（normalized_rect）、color.gradient_stops（list）、color.contrast（ratio/observed）、color.exposure（EV/engine）、color.tone_mapping（name）、color.output_transform（name） |
| 构图 | composition.subject_bounds（normalized_rect）、composition.subject_scale（fraction）、composition.anchor_position（normalized_xy）、composition.foreground_layers（list）、composition.background_layers（list）、composition.occlusion_order（list）、composition.negative_space（normalized_rect）、composition.safe_area（normalized_rect） |
| 镜头 | camera.projection（name）、camera.position（scene_units）、camera.rotation（degrees/quaternion）、camera.fov（degrees）、camera.focal_length（mm）、camera.sensor_size（mm）、camera.target（scene_units）、camera.path（keyframes）、camera.focus_distance（scene_units）、camera.aperture（f-stop）、camera.shutter（seconds/angle）、camera.shot_start（s/frame）、camera.shot_end（s/frame）、camera.transition_type（name）、camera.transition_duration（s） |
| 光影 | lighting.key_direction（vector/degrees）、lighting.key_intensity（engine_units）、lighting.key_color（hex/K）、lighting.fill_intensity（engine_units）、lighting.key_fill_ratio（ratio）、lighting.rim_light（object）、lighting.environment（asset/name）、lighting.environment_strength（engine_units）、lighting.shadow_softness（scene_units/observed）、lighting.contact_shadow（object） |
| 几何与建模 | geometry.object_id（text）、geometry.representation（2D/mesh/curve/instance）、geometry.dimensions（scene_units）、geometry.coordinate_system（name）、geometry.geometry_detail（text）、geometry.model_source（uri/license）、geometry.uv_mapping（name）、geometry.rig（object）、geometry.constraints（list） |
| 材质 | material.slot（text）、material.base_color（hex/linear）、material.roughness（0–1/engine）、material.metalness（0–1）、material.specular（engine_units）、material.clearcoat（0–1）、material.transmission（0–1）、material.ior（ratio）、material.opacity（0–1）、material.normal_strength（engine_units）、material.bump_scale（scene_units）、material.emission（object） |
| 贴图与纹理 | texture.source（uri/license）、texture.map_type（name）、texture.resolution（px）、texture.uv_scale（ratio）、texture.rotation（degrees）、texture.projection（name）、texture.procedural_noise（object）、texture.seed（integer） |
| 动作 | motion.object_id（text）、motion.start（s/frame）、motion.end（s/frame）、motion.position_keys（keyframes）、motion.rotation_keys（keyframes）、motion.scale_keys（keyframes）、motion.path（curve）、motion.easing（name/curve）、motion.delay（s）、motion.overshoot（fraction/degrees）、motion.loop（rule）、motion.physical_constraints（list）、motion.simulation_step（s）、motion.cache（path/version） |
| 特效与合成 | effects.type（name）、effects.trigger（event）、effects.count（count）、effects.density（per_unit）、effects.lifetime（s）、effects.velocity（units/s）、effects.seed（integer）、effects.blend_mode（name）、effects.layer_order（integer）、effects.shadow_sync（rule）、effects.compositing（graph） |
| 文字 | typography.text（text）、typography.font_family（name/license）、typography.font_size（px/relative）、typography.weight（number）、typography.tracking（px/em）、typography.line_height（ratio）、typography.alignment（name）、typography.position（normalized_rect）、typography.stroke（object）、typography.enter_exit（keyframes） |
| 声音 | audio.present（boolean）、audio.narration_cues（list）、audio.caption_cues（list）、audio.sfx_cues（list）、audio.music_source（uri/license）、audio.beat_times（s）、audio.levels（dB/LUFS）、audio.sync_offset（s） |
| 技术实现 | implementation.engine（name）、implementation.engine_version（version）、implementation.plugins（list）、implementation.plugin_purpose（map）、implementation.plugin_license（list）、implementation.assets（uri/license）、implementation.render_backend（name）、implementation.antialiasing（name）、implementation.render_settings（object）、implementation.output_codec（name）、implementation.code_paths（list）、implementation.random_seed（integer） |

每项 source 写原工程实值、画面测量、推断或未知，附时间码/截图/工程路径、单位和可信度。reconstruction 单独写本轮实现值和代码路径。2D 不硬填 PBR；不可观察的灯光强度、焦距和插件不能冒充真实值。不适用标 not_applicable，未知标 unknown。

## 2. 逐镜拆与技术决策
分镜记录入出时间、关键帧、运动前中后、构图和转场；连续镜头内另列动作事件。逐场景写 2D/2.5D/3D 或混合、程序几何还是授权模型、引擎与插件用途、光影/材质/合成与输出设置。区分原工程证据和重建选型。

## 3. 每轮生成什么
每轮保存 analysis/<id>/versions/v001/parameters.json（本轮全部参数）、shots.json（逐镜/对象动作）、scene-plan.json（技术决策）、frames/（带时间码证据），以及本轮可运行 demo/index.html 和所需依赖。
发布形态 styles/<id>/STYLE.md 写风格规则、分镜、色板角色和实现；style.json 写目录元数据；demo/index.html 为程序化重建。原片证据与代码、推断值分开。不能用原片播放或静态截图冒充程序化样片。

## 4. 同原片比较
校正时间偏移、画幅、帧率和裁切。按同一时间码检查画风、光影、材质、镜头、动作、特效、文字与音画，保存 review.json、review.md、对照帧/视频及每项分数、理由和差异。评分口径固定，未知关键项不能当满分。

## 5. 通过则固定
总分至少 90 且必需项通过：锁定本轮参数、代码与资产版本、证据、评分与适用条件，生成 accepted-parameters.json 和 METHOD.md。保留历史轮次。新项目使用已验证版本，换主体时仍需按适用条件校准。

## 6. 不通过则回原片重拆
低于 90 或必需项失败：逐项回看原片失败帧和连续动作，找漏掉、错误或过粗的字段。新增、修改或淘汰参数，记录旧值、新值、原片证据、理由、失败项和数量变化。50 项增至 70 项只是例子，不为凑数添加字段。

## 7. 新参数重新生成，再对原片
用新版参数和原片证据重新生成同一区间样片，保留上一版，不把上一版当原片。再与同一原片比较，重复 4–7，直到通过。若证据或工具不足，报告阻碍，不伪造通过。

## 最终交付
风格目录：STYLE.md、style.json、可运行 demo/index.html 及依赖。
分析目录：source.json、各版本参数/分镜/技术决策/证据/样片/评分、ledger.json、accepted-parameters.json、METHOD.md、最终对照。方法写清如何取证、选技术、映射参数和验收。保留失败轮次和通过版本。未授权不公开素材。
