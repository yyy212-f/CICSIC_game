<template>
  <div class="app-shell">
    <!-- 隐形平铺水印：全屏覆盖，防截图盗用，不影响任何交互 -->
    <WatermarkOverlay />
    <Transition name="splash-fade">
      <div v-if="showSplash" class="splash-overlay">
        <div class="splash-card">
          <div class="splash-badge">互动叙事</div>
          <h1 class="splash-title">密羽寻踪</h1>
          <p class="splash-subtitle">沉浸式国家安全教育 · 互动叙事体验</p>

          <div class="splash-guide">
            <h3>游戏向导</h3>
            <ul>
              <li>选择世界，踏入不同历史时期的情报战场</li>
              <li>探索地图，发现情报节点与任务目标</li>
              <li>审慎决策，你的选择将影响故事走向</li>
              <li>完成考验，收集故事碎片拼凑历史真相</li>
            </ul>
          </div>

          <div class="splash-backstory">
            <h3>故事背景</h3>
            <p>1936 年冬，北平气象台地下室，你——一名大学生——在煤油灯下举起右拳，秘密加入中国共产党，代号"渡鸦"。半年后，卢沟桥枪声响起，抗战全面爆发。你接组织密令，以探亲名义离校南下，相机了解社会动态；随后辗转寻找组织，潜伏敌后，在黑暗中守望光明。</p>
            <p>你的每一次抉择——行李中藏匿什么、面对搜查如何应答、是否信任同伴——都将影响怀疑、洞察与信念三项数值，通向截然不同的结局。</p>
          </div>

          <div class="splash-disclaimer">
            <strong>题材说明</strong>
            <p>本作品为历史题材互动叙事，部分场景、人物与地图为艺术化呈现，不作为史实或地理依据。</p>
          </div>

          <button class="splash-enter" @click="enterGame">开始体验</button>
        </div>
      </div>
    </Transition>
    <router-view v-slot="{ Component }">
      <transition name="page" mode="out-in"><component :is="Component" /></transition>
    </router-view>

    <!-- 配乐开关：所有页面常驻，关闭状态记进本地存档 -->
    <button
      v-if="bgmEnabled"
      class="bgm-toggle"
      :class="{ off: muted }"
      :title="muted ? '开启配乐' : '关闭配乐'"
      aria-label="配乐开关"
      @click="toggleMute"
    ><span class="bgm-note">♪</span></button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ensureSaveLoaded } from './engine/bootstrap'
import { bgmEnabled, muted, toggleMute, unlockAudio } from './audio/bgm'
import WatermarkOverlay from './components/WatermarkOverlay.vue'

const showSplash = ref(true)

function enterGame() {
  showSplash.value = false
  // 这是一次真实的用户手势，用它解除浏览器对自动播放的限制
  unlockAudio()
}

onMounted(() => { void ensureSaveLoaded() })
</script>