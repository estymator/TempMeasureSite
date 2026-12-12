<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getLastMonthRange, getLastWeekRange, getTodayRange } from "@/utils/DateUtils";

const emit = defineEmits(["filterEvent"]);

const selectedStartDate = ref("");
const selectedEndDate = ref("");

const emitFilter = () => {
  emit("filterEvent", selectedStartDate.value + "|" + selectedEndDate.value);
};

const setRange = (range: { start: string; end: string }) => {
  selectedStartDate.value = range.start;
  selectedEndDate.value = range.end;
  emitFilter();
};

onMounted(() => {
  setRange(getLastWeekRange());
});
</script>

<template>
  <div style="color: aliceblue">
    <button type="button" @click="setRange(getTodayRange())">Dzis</button>
    <button type="button" @click="setRange(getLastWeekRange())">Ostatni tydz</button>
    <button type="button" @click="setRange(getLastMonthRange())">Ostatni miesiąc</button>
  </div>

  <div style="color: aliceblue">
    <label for="date">Zakres od: </label>
    <input type="date" id="startDate" v-model="selectedStartDate" />
  </div>

  <div style="color: aliceblue">
    <label for="date">Zakres do: </label>
    <input type="date" id="EndDate" v-model="selectedEndDate" />
  </div>

  <button @click="emitFilter">Zastosuj</button>

  <p style="color: aliceblue">
    Wybrany przedział: {{ selectedStartDate }} - {{ selectedEndDate }}
  </p>
</template>
