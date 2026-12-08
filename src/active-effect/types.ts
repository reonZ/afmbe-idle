import type { ActiveEffectTypeSchema } from "@7h3laughingman/foundry-types/client/data/_module.mjs";
import type { SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import type { ActiveEffectAFMBE, ActiveEffectChangeSchema, ActiveEffectChangeValueSchema } from ".";

type ActiveEffectType = (typeof ActiveEffectAFMBE)["BUILTIN_EFFECTS"][number]["type"];

type ActiveEffectTypeSchemaAFMBE = ActiveEffectTypeSchema;

type ActiveEffectChangeDataAFMBE<TValueSchema extends ActiveEffectChangeValueSchema = ActiveEffectChangeValueSchema> =
    SourceFromSchema<Omit<ActiveEffectChangeSchema, "value">> & {
        effect?: ActiveEffectAFMBE;
        value: SourceFromSchema<TValueSchema>;
    };

export type { ActiveEffectChangeDataAFMBE, ActiveEffectType, ActiveEffectTypeSchemaAFMBE };
