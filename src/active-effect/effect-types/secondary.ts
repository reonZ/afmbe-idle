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
            key: this.getKeyFromValue(value),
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
                label: "afmbe.actor.creature.attribute.label",
            }),
            value: CreatureModifiersField.defineValueSchema(),
        };
    }

    getKeyFromValue(value: SecondaryEffectData): SecondaryEffectSystemKey {
        return `system.${value.attribute}.max`;
    }

    updateChangeData(change: ActiveEffectChangeData, value: SecondaryEffectData) {
        super.updateChangeData(change, value);
        change.key = this.getKeyFromValue(value);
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
