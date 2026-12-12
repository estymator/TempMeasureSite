<script setup lang="ts">
import { Line } from "vue-chartjs";
import { format, parseISO } from "date-fns";
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  TimeScale,
  type ChartOptions,
} from "chart.js";
import { computed, onMounted, ref, shallowRef } from "vue";
import type { TempDTO } from "@/requests/TempDTO";
import { TempApiImplementation } from "@/requests/TempAPI";
import MainChartFilters from "./MainChartFilters.vue";
import type { ChartFilter } from "@/model/ChartFilter";
import { filterTempRows } from "@/utils/FilterTempRows";
import DataAggregation from "./DataAggregation.vue";

const temperatureApi: TempApiImplementation = new TempApiImplementation();
type SensorTemperatures = {
  sensor1: TempDTO[];
  sensor2: TempDTO[];
  sensor3: TempDTO[];
};
const sensorTemperatures = shallowRef<SensorTemperatures>({
  sensor1: [],
  sensor2: [],
  sensor3: [],
});
const chartFilterEvent = ref("");
const isLoading = ref(true);
const failedSensors = ref<number[]>([]);

onMounted(async () => {
  const results = await Promise.all(
    [1, 2, 3].map(async (sensorId) => {
      try {
        return { sensorId, temperatures: await temperatureApi.getTemps(sensorId), failed: false };
      } catch (error) {
        console.error(`Nie udało się pobrać danych czujnika ${sensorId}:`, error);
        return { sensorId, temperatures: [] as TempDTO[], failed: true };
      }
    })
  );
  failedSensors.value = results.filter((result) => result.failed).map((result) => result.sensorId);
  sensorTemperatures.value = {
    sensor1: results[0].temperatures,
    sensor2: results[1].temperatures,
    sensor3: results[2].temperatures,
  };
  isLoading.value = false;
});

ChartJS.register(
  TimeScale,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const filteredSensorTemperatures = computed(() => {
  const { sensor1, sensor2, sensor3 } = sensorTemperatures.value;
  if (!chartFilterEvent.value) {
    return { sensor1, sensor2, sensor3 };
  }

  const [startDate, endDate] = chartFilterEvent.value.split("|");
  const filter: ChartFilter = {
    startDate: parseISO(startDate),
    endDate: parseISO(endDate),
  };

  return {
    sensor1: filterTempRows(sensor1, filter),
    sensor2: filterTempRows(sensor2, filter),
    sensor3: filterTempRows(sensor3, filter),
  };
});

const chartData = computed(() => {
  const { sensor1, sensor2, sensor3 } = filteredSensorTemperatures.value;
  const labels = new Set<string>();
  const series = [sensor1, sensor2, sensor3].map((temperatures) => {
    const values = new Map<string, number>();
    for (const temp of temperatures) {
      const label = format(temp.date, "yyyy-MM-dd HH:mm");
      labels.add(label);
      if (!values.has(label)) {
        values.set(label, temp.temperature);
      }
    }
    return values;
  });
  const allLabels = Array.from(labels).sort();

  return {
    labels: allLabels,
    datasets: [
      {
        label: "Czujnik 1",
        backgroundColor: "#f87979",
        borderColor: "#f87979",
        data: allLabels.map((label) => series[0].get(label) ?? null),
      },
      {
        label: "Czujnik 2",
        backgroundColor: "#4cc9f0",
        borderColor: "#4cc9f0",
        data: allLabels.map((label) => series[1].get(label) ?? null),
      },
      {
        label: "Czujnik 3",
        backgroundColor: "#90be6d",
        borderColor: "#90be6d",
        data: allLabels.map((label) => series[2].get(label) ?? null),
      },
    ],
  };
});

const chartOptions: ChartOptions<"line"> = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
};
</script>

<template>
  <div style="display: flex">
    <div style="width: 70%">
      <MainChartFilters @filter-event="(filter) => (chartFilterEvent = filter)" />
      <p v-if="isLoading" style="color: aliceblue" role="status">
        Ładowanie danych czujników...
      </p>
      <p v-if="failedSensors.length" style="color: aliceblue" role="alert">
        Nie udało się pobrać danych czujników: {{ failedSensors.join(", ") }}.
      </p>
      <div v-if="!isLoading" style="height: 480px; width: 100%">
        <Line id="my-chart-id" :options="chartOptions" :data="chartData" />
      </div>
    </div>
    <div v-if="!isLoading" style="color: aliceblue">
      <DataAggregation :sensor-temperatures="filteredSensorTemperatures" />
    </div>
  </div>
</template>
