const predictionService = require("../services/prediction.service");

// Comprobar que el servicio está en funcionamiento
function health(req, res) {
    res.json({
        status: "ok",
        service: "prediction-service"
    });
}

// Comprobar que el modelo está listo para predecir
function ready(req, res) {
    if (predictionService.isReady()) {
        return res.json({
            ready: true,
            modelVersion: predictionService.MODEL_VERSION
        });
    }

    res.status(503).json({
        ready: false,
        modelVersion: predictionService.MODEL_VERSION,
        message: "Model is not ready"
    });
}

// Consultar características
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar petición de predicción
async function predict(req, res) {
    try {
        const { features, meta } = req.body || {};

        // 1. Validar, normalizar e inferir
        const { prediction, latencyMs } =
            await predictionService.predict(features);

        // 2. Guardar en MongoDB
        const guardada = await predictionService.savePrediction({
            dataId: meta?.dataId,
            correlationId: meta?.correlationId,
            source: meta?.source,
            features: features,
            featureCount: features.length,
            prediction: prediction,
            latencyMs: latencyMs
        });

        // 3. Responder según el contrato
        res.status(201).json({
            predictionId: guardada._id.toString(),
            prediction: prediction,
            timestamp: guardada.createdAt.toISOString(),
            latencyMs: latencyMs
        });

    } catch (error) {
        console.error(error);

        const status = error.status || 500;

        res.status(status).json({
            error: status === 500
                ? "Error al ejecutar la predicción"
                : error.message
        });
    }
}

module.exports = {
    health,
    ready,
    getFeatures,
    predict
};