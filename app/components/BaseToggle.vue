<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: boolean): void;
}>();

const onToggle = () => {
  if (props.disabled) return;
  emit("update:modelValue", !props.modelValue);
};
</script>

<template>
  <button
    type="button"
    role="switch"
    :disabled="disabled"
    :aria-checked="modelValue"
    class="relative inline-flex h-8 w-14 shrink-0 items-center rounded-lg border transition-colors duration-200 focus:outline-none"
    :class="[
      disabled ? 'cursor-not-allowed' : 'cursor-pointer',
      disabled
        ? 'border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/80'
        : modelValue
          ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/70'
          : 'border-rose-300 bg-rose-50/80 dark:border-rose-900/60 dark:bg-rose-950/40',
    ]"
    @click="onToggle">
    <span
      class="inline-block h-5 w-5 transform rounded-md transition-transform duration-200"
      :class="[
        modelValue ? 'translate-x-7' : 'translate-x-1',
        disabled
          ? 'bg-slate-400 dark:bg-slate-600'
          : modelValue
            ? 'bg-emerald-600 dark:bg-emerald-400'
            : 'bg-rose-400 dark:bg-rose-500',
      ]" />
  </button>
</template>
