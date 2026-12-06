import * as R from "remeda";

function configToFieldChoices<T extends string>(configs: Record<T, { label: string }>): () => Record<T, string> {
    return (() => R.mapValues(configs, R.prop("label"))) as any;
}

export { configToFieldChoices };
