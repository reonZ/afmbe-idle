import { CREATURE_SECONDARIES } from "actor";
import * as R from "remeda";
import { SecondaryChangeKey, SecondaryChangeSchemaExtension } from ".";
import { ActiveEffectAFMBE, ActiveEffectChangeDataAFMBE, ActiveEffectTypeDataModelAFMBE } from "..";
import fields = foundry.data.fields;

class SecondaryEffectTypeDataModel<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ActiveEffectTypeDataModelAFMBE<TParent, SecondaryChangeSchemaExtension, SecondaryChangeKey, "final"> {
    static defineChangeSchemaExtension(): SecondaryChangeSchemaExtension {
        return {
            attribute: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                initial: CREATURE_SECONDARIES[0],
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.SECONDARY, R.prop("label")),
                label: "afmbe.actor.creature.attribute.label",
            }),
        };
    }

    static get systemKeys(): SecondaryChangeKey[] {
        return R.map(CREATURE_SECONDARIES, (key) => `system.${key}.max` as const);
    }

    static get allowedPhases(): ["final"] {
        return ["final"];
    }

    get fieldKeys(): string[] {
        return ["attribute", "value"];
    }

    computeKey(change: ActiveEffectChangeDataAFMBE<SecondaryChangeSchemaExtension>): SecondaryChangeKey {
        return `system.${change.attribute}.max`;
    }

    computePhase(change: ActiveEffectChangeDataAFMBE<SecondaryChangeSchemaExtension>): "final" {
        return "final";
    }
}

export { SecondaryEffectTypeDataModel };
