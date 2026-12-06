import { CREATURE_MODIFIER_AFFECTS, CreatureAFMBE, CreatureAttributeField, CreatureModifier } from "actor";
import { BooleanField, configToFieldChoices } from "fields";
import * as R from "remeda";
import { BaseEffectChange, EffectChangeModelProps, ModifierChangeKey, ModifierChangeSchemaExtension } from ".";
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

    getApplyChanges(current: CreatureModifier[]): CreatureModifier {
        throw new Error("Method not implemented.");

        //         if (change.type !== "add" || !actor.isOfType("creature") || !R.isArray(current)) return;
        //
        //         const data = foundry.utils.deepClone(change);
        //         const modifier = new CreatureModifier(data, {
        //             actor,
        //             item: change.effect?.item,
        //             origin: change.effect?.system.origin,
        //         });
        //
        //         changes[change.key] = current.concat(modifier);
    }

    isValidTargetValue(value: unknown): value is CreatureModifier[] {
        return R.isArray(value);
    }
}

interface ModifierActiveEffectChange extends EffectChangeModelProps<ModifierChangeSchemaExtension> {}

export { ModifierActiveEffectChange };
