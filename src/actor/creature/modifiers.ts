import * as R from "remeda";
import {
    CREATURE_MODIFIER_AFFECTS,
    CreatureAttributeField,
    CreatureModifierSchema,
    CreatureModifierTargetsSchema,
} from ".";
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
            value: this.defineValueSchema(),
        };
    }

    static defineValueSchema() {
        return new fields.NumberField<number, number, true, false, true>({
            required: true,
            nullable: false,
            integer: true,
            initial: 1,
            label: "EFFECT.FIELDS.changes.element.value.label",
        });
    }

    static defineTargetSchema(): CreatureModifierTargetsSchema {
        return {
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
                initial: CREATURE_MODIFIER_AFFECTS[0],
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
