const systemConfig = {
    ACTOR: {
        CREATURE: {
            ATTRIBUTE: {
                strength: {
                    label: "afmbe.actor.creature.attribute.strength.label",
                },
                dexterity: {
                    label: "afmbe.actor.creature.attribute.dexterity.label",
                },
                constitution: {
                    label: "afmbe.actor.creature.attribute.constitution.label",
                },
                intelligence: {
                    label: "afmbe.actor.creature.attribute.intelligence.label",
                },
                perception: {
                    label: "afmbe.actor.creature.attribute.perception.label",
                },
                willpower: {
                    label: "afmbe.actor.creature.attribute.willpower.label",
                },
            },
            MODIFIER: {
                AFFECTS: {
                    all: {
                        label: "afmbe.actor.creature.modifier.affects.all",
                    },
                    task: {
                        label: "afmbe.actor.creature.modifier.affects.task",
                    },
                    test: {
                        label: "afmbe.actor.creature.modifier.affects.test",
                    },
                },
            },
            SECONDARY: {
                life: {
                    label: "afmbe.actor.creature.life.label",
                },
                endurance: {
                    label: "afmbe.actor.creature.endurance.label",
                },
                essence: {
                    label: "afmbe.actor.creature.essence.label",
                },
            },
            SPEED: {
                TARGET: {
                    base: {
                        label: "afmbe.actor.creature.speed.target.base",
                    },
                    total: {
                        label: "afmbe.actor.creature.speed.target.total",
                    },
                },
                UPDATE: {
                    add: {
                        label: "EFFECT.CHANGES.TYPES.add",
                    },
                    multiply: {
                        label: "EFFECT.CHANGES.TYPES.multiply",
                    },
                },
            },
        },
    },
    EFFECT: {
        attributeBoost: {
            label: "EFFECT.CHANGES.TYPES.attributeBoost",
        },
        rollModifier: {
            label: "EFFECT.CHANGES.TYPES.rollModifier",
        },
        secondaryBoost: {
            label: "EFFECT.CHANGES.TYPES.secondaryBoost",
        },
        speedBoost: {
            label: "EFFECT.CHANGES.TYPES.speedBoost",
        },
    },
    ITEM: {
        QUALITY: {
            CATEGORY: {
                mental: {
                    label: "afmbe.item.quality.category.mental",
                },
                physical: {
                    label: "afmbe.item.quality.category.physical",
                },
                social: {
                    label: "afmbe.item.quality.category.social",
                },
                supernatural: {
                    label: "afmbe.item.quality.category.supernatural",
                },
            },
            TYPE: {
                drawback: {
                    label: "afmbe.item.quality.type.drawback",
                },
                quality: {
                    label: "afmbe.item.quality.type.quality",
                },
            },
        },
    },
};

export default systemConfig;
