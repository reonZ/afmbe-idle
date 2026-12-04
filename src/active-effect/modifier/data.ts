import { CREATURE_MODIFIER_AFFECTS, CreatureAttributeField, CreatureModifier } from "actor";
import * as R from "remeda";
import { ModifierChangeKey, ModifierChangeSchemaExtension } from ".";
import {
    ActiveEffectAFMBE,
    ActiveEffectChangeDataAFMBE,
    ActiveEffectTypeDataModelAFMBE,
    EffectTemplateFieldConfigs,
} from "..";
import fields = foundry.data.fields;

class ModifierEffectTypeDataModel<
    TParent extends ActiveEffectAFMBE = ActiveEffectAFMBE,
> extends ActiveEffectTypeDataModelAFMBE<TParent, ModifierChangeSchemaExtension, ModifierChangeKey, "final"> {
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
                initial: "",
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

    static get systemKeys(): ModifierChangeKey[] {
        return ["system.modifiers"];
    }

    static get allowedPhases(): ["final"] {
        return ["final"];
    }

    get fieldKeys(): string[] {
        return ["active", "label", "value", "affects", "targets.attribute"];
    }

    applyAdd(
        key: ModifierChangeKey,
        current: unknown,
        change: ActiveEffectChangeDataAFMBE<ModifierChangeSchemaExtension>,
        changes: Record<string, any>,
    ) {
        const actor = this.actor;
        const item = this.item;

        if (actor?.isOfType("creature") && item && R.isArray(current)) {
            const data = foundry.utils.deepClone(change);
            const modifier = new CreatureModifier(data, actor, item);
            changes[key] = current.concat(modifier);
        }
    }

    computeKey(change: ActiveEffectChangeDataAFMBE<ModifierChangeSchemaExtension>): ModifierChangeKey {
        return "system.modifiers";
    }

    computePhase(change: ActiveEffectChangeDataAFMBE<ModifierChangeSchemaExtension>): "final" {
        return "final";
    }

    getTemplateFieldConfig(
        name: string,
        change: ActiveEffectChangeDataAFMBE<ModifierChangeSchemaExtension>,
    ): EffectTemplateFieldConfigs {
        switch (name) {
            case "label":
                return { label: true, placeholder: CreatureModifier.computeLabel(change, this.item) };
            default:
                return { label: true };
        }
    }

    updateChangeSource(change: ActiveEffectChangeDataAFMBE<ModifierChangeSchemaExtension>): void {
        super.updateChangeSource(change);
        change.origin ||= this.item?.uuid ?? null;
    }
}

export { ModifierEffectTypeDataModel };
