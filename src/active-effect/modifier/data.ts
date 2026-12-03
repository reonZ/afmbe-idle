import { ActiveEffectAFMBE, ActiveEffectChangeDataAFMBE, ActiveEffectTypeDataModelAFMBE } from "..";
import { ModifierChangeKey, ModifierChangeSchemaExtension } from ".";
import fields = foundry.data.fields;
import * as R from "remeda";
import { CREATURE_MODIFIER_AFFECTS, CreatureAttributeField, CreatureModifier } from "actor";
import { ActiveEffectChangeType } from "@7h3laughingman/foundry-types/common/constants.mjs";
import { localize } from "utils";

class ModifierEffectTypeDataModel<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ActiveEffectTypeDataModelAFMBE<TParent, ModifierChangeSchemaExtension, ModifierChangeKey> {
    static defineChangeSchemaExtension(): ModifierChangeSchemaExtension {
        return {
            active: new fields.BooleanField({
                label: "afmbe.actor.creature.modifier.active",
            }),
            affects: new fields.StringField({
                required: true,
                nullable: false,
                initial: CREATURE_MODIFIER_AFFECTS[0],
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.MODIFIER.AFFECTS, R.prop("label")),
                label: "afmbe.actor.creature.modifier.affects.label",
            }),
            label: new fields.StringField({
                required: true,
                nullable: false,
                blank: true,
                initial: () => localize("afmbe.actor.creature.modifier.label"),
                label: "afmbe.effect.label",
            }),
            origin: new fields.DocumentUUIDField({
                embedded: true,
                type: "Item",
            }),
            targets: new fields.SchemaField({
                attribute: new CreatureAttributeField({
                    label: "afmbe.actor.creature.modifier.targets.attribute",
                    nullable: true,
                    required: false,
                }),
                traits: new fields.ArrayField(
                    new fields.StringField({
                        required: true,
                        nullable: false,
                        blank: false,
                    }),
                ),
            }),
        };
    }

    static defineKeys(): ModifierChangeKey[] {
        return ["system.modifiers"];
    }

    get types(): ActiveEffectChangeType[] {
        return ["add"];
    }

    applyAdd(
        key: ModifierChangeKey,
        current: unknown,
        change: ActiveEffectChangeDataAFMBE<ModifierChangeSchemaExtension>,
        changes: Record<string, any>,
    ) {
        if (R.isArray(current)) {
            changes[key] = current.concat({
                active: change.active,
                affects: change.affects,
                label: change.label,
                origin: change.origin ?? change.effect?.item?.uuid ?? null,
                targets: foundry.utils.deepClone(change.targets),
                value: change.value,
            } satisfies CreatureModifier);
        }
    }

    computeKeyFromChange(change: ActiveEffectChangeDataAFMBE<ModifierChangeSchemaExtension>): ModifierChangeKey {
        return "system.modifiers";
    }
}

export { ModifierEffectTypeDataModel };
