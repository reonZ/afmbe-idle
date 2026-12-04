import { ValueFieldResolver } from "fields";
import { TaskRoll } from "roll";
import type { GameSettings } from "settings";

const systemGame = {
    settings: {} as GameSettings,
    TaskRoll: TaskRoll,
    fields: {
        resolver: new ValueFieldResolver(),
    },
};

export default systemGame;
