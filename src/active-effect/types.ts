import type { ActiveEffectTypeSchema } from "@7h3laughingman/foundry-types/client/data/_module.mjs";
import type { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import type { ActiveEffectAFMBE } from ".";

type ActiveEffectType = (typeof ActiveEffectAFMBE)["BUILTIN_EFFECTS"][number]["type"];

type ActiveEffectTypeSchemaAFMBE = ActiveEffectTypeSchema;

type ActiveEffectChangeDataAFMBE = Omit<ActiveEffectChangeData, "key"> & {
    key: string;
};

export type { ActiveEffectChangeDataAFMBE, ActiveEffectType, ActiveEffectTypeSchemaAFMBE };
