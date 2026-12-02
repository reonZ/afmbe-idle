import { SourceFromSchema } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { CreatureModifierSchema, CreatureModifiersField } from "actor";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeAFMBE, ActiveEffectTypeFieldConfigs } from ".";
import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { ResolvableStringField } from "fields";

class ModifierActiveEffectType extends ActiveEffectTypeAFMBE<
    ModifierEffectSchema,
    ModifierEffectFieldKey,
    ModifierEffectSystemKey
> {
    get id(): "rollModifier" {
        return "rollModifier";
    }

    get systemKeys(): ModifierEffectSystemKey[] {
        return ["system.modifiers"];
    }

    get fieldKeys(): ModifierEffectFieldKey[] {
        return ["active", "label", "value", "affects", "targets.attribute"];
    }

    cleanValue(value: DeepPartial<ModifierEffectData>): ModifierEffectData {
        const cleaned = super.cleanValue(value);
        cleaned.value ||= "1";
        return cleaned;
    }

    createChangeSource(parent: ItemAFMBE): ActiveEffectChangeDataAFMBE<ModifierEffectData, ModifierEffectSystemKey> {
        return {
            key: "system.modifiers",
            phase: "final",
            type: "add",
            value: this.cleanValue({ label: parent.name }),
        };
    }

    defineSchema(): ModifierEffectSchema {
        const schema = R.omit(CreatureModifiersField.defineSchema(), ["value"]);

        return {
            ...schema,
            value: new ResolvableStringField(),
        };
    }

    getConfig(key: ModifierEffectFieldKey, data: ModifierEffectData, parent: ItemAFMBE): ActiveEffectTypeFieldConfigs {
        switch (key) {
            case "label":
                return { placeholder: data.label || parent.name, label: true };
            default:
                return { label: true };
        }
    }

    processApplyChange(
        change: WithRequired<ActiveEffectChangeDataAFMBE<ModifierEffectData, ModifierEffectSystemKey>, "priority">,
    ): ActiveEffectChangeData {
        change.value.origin = change.effect?.item?.uuid ?? null;
        return change;
    }
}

type ModifierEffectSystemKey = "system.modifiers";

type ModifierEffectFieldKey = Exclude<keyof ModifierEffectSchema, "targets"> | "targets.attribute";

type ModifierEffectSchema = Omit<CreatureModifierSchema, "value"> & {
    value: ResolvableStringField;
};

type ModifierEffectData = SourceFromSchema<ModifierEffectSchema>;

export { ModifierActiveEffectType };
