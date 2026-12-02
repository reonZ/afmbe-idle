import { ActiveEffectChangeData } from "@7h3laughingman/foundry-types/client/documents/_types.mjs";
import { ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { SourceFromSchema, StringField } from "@7h3laughingman/foundry-types/common/data/fields.mjs";
import { PositiveIntegerField, ResolvableStringField } from "fields";
import * as R from "remeda";
import { ActiveEffectChangeDataAFMBE, ActiveEffectTypeAFMBE } from ".";
import fields = foundry.data.fields;

const SPEED_UPDATES = ["add", "multiply"] as const satisfies ActiveEffectChangeType[];

class SpeedActiveEffectType extends ActiveEffectTypeAFMBE<
    SpeedEffectSchema,
    SpeedEffectFieldKey,
    SpeedEffectSystemKey
> {
    get id(): "speedBoost" {
        return "speedBoost";
    }

    get systemKeys(): SpeedEffectSystemKey[] {
        return ["system.speed.base"];
    }

    get fieldKeys(): SpeedEffectFieldKey[] {
        return ["update", "value", "priority"];
    }

    cleanValue(value: DeepPartial<SpeedEffectData>): SpeedEffectData {
        const cleaned = super.cleanValue(value);
        cleaned.value ||= "1";
        return cleaned;
    }

    createChangeSource(): ActiveEffectChangeDataAFMBE<SpeedEffectData, SpeedEffectSystemKey> {
        const value = this.cleanValue({});
        return {
            key: "system.speed.base",
            phase: "final",
            priority: value.priority,
            type: value.update,
            value,
        };
    }

    defineSchema(): SpeedEffectSchema {
        return {
            priority: new PositiveIntegerField({
                initial: CONST.ACTIVE_EFFECT_CHANGE_TYPES[SPEED_UPDATES[0]],
                min: 1,
                label: "EFFECT.FIELDS.changes.element.priority.label",
            }),
            update: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                initial: SPEED_UPDATES[0],
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.SPEED.UPDATE, R.prop("label")),
                label: "afmbe.actor.creature.speed.update.label",
            }),
            value: new ResolvableStringField(),
        };
    }

    updateChangeData(change: ActiveEffectChangeData, value: SpeedEffectData) {
        super.updateChangeData(change, value);
        change.priority = value.priority;
        change.type = value.update;
    }
}

type SpeedEffectUpdate = (typeof SPEED_UPDATES)[number];

type SpeedEffectFieldKey = keyof SpeedEffectSchema;

type SpeedEffectSystemKey = "system.speed.base";

type SpeedEffectSchema = {
    priority: PositiveIntegerField;
    update: StringField<SpeedEffectUpdate, SpeedEffectUpdate, true, false, true>;
    value: ResolvableStringField;
};

type SpeedEffectData = SourceFromSchema<SpeedEffectSchema>;

export { SpeedActiveEffectType };
