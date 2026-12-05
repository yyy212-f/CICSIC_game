<template>
  <main class="page feature-page cinema-page">
    <header class="topbar">
      <div><p class="eyebrow">国安题库</p><h1>每日知识问答</h1></div>
      <button @click="router.back()">← 地图</button>
    </header>

    <section class="feature-card">
      <template v-if="!doneToday">
        <div class="quiz-meta">
          <span>{{ quiz.sourceType === 'movie' ? `观影互动 · 《${quiz.source}》` : '国家安全知识' }}</span>
          <span>{{ typeLabel }}</span>
        </div>
        <p class="story">{{ quiz.question }}</p>
        <div class="choice-list">
          <button
            v-for="(option, index) in quiz.options"
            :key="option"
            :class="{ selected: picked.includes(index) }"
            :disabled="lockedOut"
            @click="choose(index)"
          ><strong>{{ letter(index) }}</strong>{{ option }}</button>
        </div>
        <button v-if="isMulti && !lockedOut" class="quiz-submit" :disabled="!picked.length" @click="submit">提交作答</button>
        <p v-if="result" class="notice">{{ result }}</p>
      </template>

      <template v-else>
        <p v-if="result" class="notice">{{ result }}</p>
        <p v-if="lockedOut" class="notice">今日作答机会已用完。正确答案：{{ answerText }}。明日零点后可再来。</p>
        <p v-else class="notice">今日题目已完成，明日再来。</p>
        <p class="muted">题库共 {{ quizBank.length }} 题，涵盖 7 部谍战影片与国家安全知识。</p>
      </template>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useGameStore } from '../stores/gameStore'
import { autoSave } from '../engine/SaveManager'
import { quizBank } from '../data/resourceData'

const MAX_ATTEMPTS = 2

const router = useRouter()
const store = useGameStore()

// 用本地日期而非 toISOString，避免东八区凌晨被判成前一天
function localDate() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

const today = localDate()
// 按本地时区计算“第几天”，避免东八区凌晨仍沿用前一 UTC 日、重复抽到同一题
const dayNumber = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000)
const quiz = computed(() => quizBank[dayNumber % quizBank.length])
const record = computed(() => store.quizRecords[quiz.value.id])
const doneToday = computed(() => store.dailyQuizDate === today)
const lockedOut = computed(() => doneToday.value && !(record.value?.passed ?? false))
const isMulti = computed(() => quiz.value.type === 'multi')
const typeLabel = computed(() => ({ single: '单选题', judge: '判断题', multi: '多选题' })[quiz.value.type])

const picked = ref<number[]>([])
const result = ref('')

const answerText = computed(() => quiz.value.answer.map(i => `${letter(i)}. ${quiz.value.options?.[i] ?? ''}`).join('；'))
const letter = (index: number) => String.fromCharCode(65 + index)

function choose(index: number) {
  if (lockedOut.value) return
  if (isMulti.value) {
    picked.value = picked.value.includes(index) ? picked.value.filter(i => i !== index) : [...picked.value, index]
    return
  }
  picked.value = [index]
  submit()
}

function submit() {
  const q = quiz.value
  if (!picked.value.length) return
  const correct = q.answer.length === picked.value.length && q.answer.every(i => picked.value.includes(i))

  if (correct) {
    store.addFeathers(q.rewards.feathers)
    store.quizRecords[q.id] = { wrongAttempts: 0, passed: true }
    store.dailyQuizDate = today
    result.value = `回答正确：羽毛 +${q.rewards.feathers}`
  } else {
    const wrong = (record.value?.wrongAttempts ?? 0) + 1
    store.quizRecords[q.id] = { wrongAttempts: wrong, passed: false }
    if (wrong >= MAX_ATTEMPTS) {
      store.dailyQuizDate = today
      result.value = '回答错误'
    } else {
      result.value = `回答错误，还可再试 ${MAX_ATTEMPTS - wrong} 次`
      picked.value = []
    }
  }
  void autoSave()
}
</script>
