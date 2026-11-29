import * as R from "remeda";
import { CreatureAttributeType, CreatureModifierSchema, CreatureModifierTargetsSchema } from ".";
import fields = foundry.data.fields;

class CreatureModifiersField extends fields.ArrayField<fields.SchemaField<CreatureModifierSchema>> {
    static defineBaseSchema(): Pick<CreatureModifierSchema, "label" | "origin" | "value"> {
        return {
            label: new fields.StringField({
                required: true,
                nullable: false,
                blank: false,
                label: "afmbe.effect.label",
            }),
            origin: new fields.DocumentUUIDField({
                embedded: true,
                type: "Item",
            }),
            value: new fields.NumberField({
                required: true,
                nullable: false,
                integer: true,
                initial: 1,
                label: "afmbe.effect.value",
            }),
        };
    }

    static defineTargetSchema(): CreatureModifierTargetsSchema {
        return {
            attribute: new fields.StringField<CreatureAttributeType, CreatureAttributeType, false, true, true>({
                required: false,
                nullable: true,
                blank: false,
                initial: undefined,
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.ATTRIBUTE, R.prop("label")),
                label: "afmbe.actor.creature.modifier.targets.attribute",
            }),
            traits: new fields.ArrayField(
                new fields.StringField({
                    required: true,
                    nullable: false,
                    blank: false,
                }),
            ),
        };
    }

    static defineSchema(): CreatureModifierSchema {
        return {
            ...CreatureModifiersField.defineBaseSchema(),
            active: new fields.BooleanField({
                label: "afmbe.actor.creature.modifier.active",
            }),
            affects: new fields.StringField({
                required: true,
                nullable: false,
                initial: "all",
                choices: () => R.mapValues(CONFIG.AFMBE.ACTOR.CREATURE.MODIFIER.AFFECTS, R.prop("label")),
                label: "afmbe.actor.creature.modifier.affects.label",
            }),
            targets: new fields.SchemaField(CreatureModifiersField.defineTargetSchema()),
        };
    }

    constructor() {
        super(new fields.SchemaField(CreatureModifiersField.defineSchema()));
    }
}

export { CreatureModifiersField };
