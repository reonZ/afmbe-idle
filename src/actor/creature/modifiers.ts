import { ResolvableStringField } from "fields";
import * as R from "remeda";
import {
    CREATURE_MODIFIER_AFFECTS,
    CreatureAttributeField,
    CreatureModifierSchema,
    CreatureModifierTargetsSchema,
} from ".";
import fields = foundry.data.fields;

class CreatureModifiersField extends fields.ArrayField<fields.SchemaField<CreatureModifierSchema>> {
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
            value: new ResolvableStringField(),
        };
    }

    constructor() {
        super(new fields.SchemaField(CreatureModifiersField.defineSchema()));
    }
}

export { CreatureModifiersField };
