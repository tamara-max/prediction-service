"use strict";

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const PredictionSchema = new Schema(
    {
        // Trazabilidad
        dataId: { type: String, default: null },
        correlationId: { type: String, default: null },
        source: { type: String, default: null },

        // Entrada y salida del modelo
        features: { type: [Number], required: true },
        featureCount: { type: Number, required: true },
        prediction: { type: Number, required: true },

        // Información técnica
        latencyMs: { type: Number, required: true },
        modelVersion: { type: String, default: "v1.0" }
    },
    {
        // Añade createdAt automáticamente (será el "timestamp" de la respuesta)
        timestamps: { createdAt: true, updatedAt: false }
    }
);

module.exports = mongoose.model("Prediction", PredictionSchema);