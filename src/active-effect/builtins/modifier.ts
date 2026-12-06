import { CREATURE_MODIFIER_AFFECTS, CreatureAFMBE, CreatureAttributeField, CreatureModifier } from "actor";
import { BooleanField, configToFieldChoices, ValueFieldResolverProcessOptions } from "fields";
import { ItemAFMBE } from "item";
import * as R from "remeda";
import { ActiveEffectChangeModelProps, BaseEffectChange, ModifierChangeKey, ModifierChangeSchemaExtension } from ".";
import fields = foundry.data.fields;

class ModifierActiveEffectChange extends BaseEffectChange<
    CreatureAFMBE,
    ModifierChangeKey,
    ModifierChangeSchemaExtension,
    CreatureModifier[]
> {
    static type: "modifier" = "modifier";

    static changeKeys: ModifierChangeKey[] = ["system.modifiers"];

    static defineSchemaExtension(): ModifierChangeSchemaExtension {
        return {
            active: new BooleanField(),
            affects: new fields.StringField({
                required: true,
                nullable: false,
                initial: CREATURE_MODIFIER_AFFECTS[0],
                choices: configToFieldChoices(CONFIG.AFMBE.ACTOR.CREATURE.MODIFIER.AFFECTS),
            }),
            label: new fields.StringField({
                required: true,
                nullable: false,
                blank: true,
                initial: "",
            }),
            targets: new fields.SchemaField({
                attribute: new CreatureAttributeField({ nullable: true, required: false }),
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

    static isValidTargetValue(value: unknown): value is CreatureModifier[] {
        return R.isArray(value);
    }

    getApplyUpdate(): CreatureModifier {
        return new CreatureModifier(this, {
            actor: this.effect?.actor as CreatureAFMBE | undefined,
            item: this.effect?.item as ItemAFMBE<CreatureAFMBE>,
            origin: this.effect?.system.origin,
        });
    }

    getValueProcessOptions(): ValueFieldResolverProcessOptions {
        return { step: 1 };
    }
}

interface ModifierActiveEffectChange extends ActiveEffectChangeModelProps<ModifierChangeSchemaExtension> {}

export { ModifierActiveEffectChange };
