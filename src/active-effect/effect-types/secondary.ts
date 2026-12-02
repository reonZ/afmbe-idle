import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { SourceFromSchema, StringField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { CREATURE_SECONDARIES, CreatureModifiersField, CreatureSecondaryType, ModifierValueSchema } from "actor";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeAFMBE } from ".";
import fields = foundry.data.fields;

class SecondaryActiveEffectType extends ActiveEffectTypeAFMBE<
    SecondaryEffectSchema,
    SecondaryEffectFieldKey,
    SecondaryEffectSystemKey
> {
    get id(): "secondaryBoost" {
        return "secondaryBoost";
    }

    get systemKeys(): SecondaryEffectSystemKey[] {
        return R.map(CREATURE_SECONDARIES, (key) => `system.${key}.max` as const);
    }

    get fieldKeys(): SecondaryEffectFieldKey[] {
        return ["attribute", "value"];
    }

    cleanValue(value: DeepPartial<SecondaryEffectData>): SecondaryEffectData {
        const cleaned = super.cleanValue(value);
        cleaned.value ||= 1;
        return cleaned;
    }

    createChangeSource(): ActiveEffectChangeDataAFMBE<SecondaryEffectData, SecondaryEffectSystemKey> {
        const value = this.cleanValue({});
        return {
            key: `system.${value.attribute}.max`,
            phase: "final",
            type: "add",
            value,
        };
    }

    defineSchema(): SecondaryEffectSchema {
        return {
            attribute: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                initial: CREATURE_SECONDARIES[0],
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.SECONDARY, R.prop("label")),
                label: "afmbe.actor.creature.attribute.secondary",
            }),
            value: CreatureModifiersField.defineValueSchema(),
        };
    }

    processApplyChange(
        change: WithRequired<ActiveEffectChangeDataAFMBE<SecondaryEffectData, SecondaryEffectSystemKey>, "priority">,
    ): ActiveEffectChangeData {
        return {
            ...change,
            value: R.isNumber(change.value) ? change.value : change.value.value,
        };
    }

    updateChangeData(change: ActiveEffectChangeData, value: SecondaryEffectData) {
        super.updateChangeData(change, value);
        change.key = `system.${value.attribute}.max` satisfies SecondaryEffectSystemKey;
    }
}

type SecondaryEffectSystemKey = `system.${CreatureSecondaryType}.max`;

type SecondaryEffectFieldKey = keyof SecondaryEffectSchema;

type SecondaryEffectSchema = {
    attribute: StringField<CreatureSecondaryType, CreatureSecondaryType, true, false, true>;
    value: ModifierValueSchema;
};

type SecondaryEffectData = SourceFromSchema<SecondaryEffectSchema>;

export { SecondaryActiveEffectType };
