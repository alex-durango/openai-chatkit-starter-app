"use client";

import { useState } from 'react';

interface AnalysisResult {
  patientSpeech: string;
  hasDistortion: boolean;
  distortionTypes: string[];
  stages: {
    stage1_subjectivity: {
      objectiveFacts: string;
      subjectiveThoughts: string;
    };
    stage2_contrastive: {
      supportingReasoning: string;
      contradictingReasoning: string;
    };
    stage3_schema: {
      underlyingSchema: string;
      cognitiveMode: string;
    };
  };
  fullAnalysis: string;
}

export default function DoTAnalyzer() {
  const [patientSpeech, setPatientSpeech] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exampleSpeeches = [
    {
      label: "Magnification Example",
      text: "My professor said he made some corrections on my paper, so I know I'll probably fail the class."
    },
    {
      label: "Personalization Example",
      text: "My son is pretty quiet today. I wonder what I did to upset him."
    },
    {
      label: "Mind Reading Example",
      text: "My advisor was quiet in our meeting today. He must have done something wrong that upsets my advisor. I probably disappointed him with my research progress."
    },
    {
      label: "Complex Example",
      text: "Lately I have been extremely unhappy for no apparent reason. I feel empty almost all the time. It is like nothing can give me genuine joy anymore. I also feel alone a lot, even though I do have friends and close friends. Whenever I try to imagine my future all I see is one full of obstacles. I have become so consumed in sadness and I do not know how to deal anymore. I feel so confused and I do not understand myself anymore."
    }
  ];

  const handleAnalyze = async () => {
    if (!patientSpeech.trim()) {
      setError('Please enter some text to analyze');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/analyze-dot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ patientSpeech }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed');
      }

      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100 mb-2">
            Diagnosis of Thought (DoT) Analyzer
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Multi-stage cognitive distortion detection system
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Patient Speech Input
          </h2>
          
          <textarea
            value={patientSpeech}
            onChange={(e) => setPatientSpeech(e.target.value)}
            placeholder="Enter patient speech to analyze for cognitive distortions..."
            className="w-full h-32 p-4 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />

          {/* Example Buttons */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-sm text-slate-600 dark:text-slate-400 self-center mr-2">
              Try an example:
            </span>
            {exampleSpeeches.map((example, i) => (
              <button
                key={i}
                onClick={() => setPatientSpeech(example.text)}
                className="px-3 py-1 text-sm bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
                disabled={loading}
              >
                {example.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading || !patientSpeech.trim()}
            className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {loading ? 'Analyzing... (this may take 30-60 seconds)' : 'Analyze with DoT Pipeline'}
          </button>

          {error && (
            <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-800 dark:text-red-200 font-medium">Error:</p>
              <p className="text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}
        </div>

        {/* Results Section */}
        {result && (
          <div className="space-y-6">
            {/* Summary Card */}
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-4">
                Analysis Summary
              </h2>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Cognitive Distortion Detected</p>
                  <p className={`text-2xl font-bold ${result.hasDistortion ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                    {result.hasDistortion ? 'YES' : 'NO'}
                  </p>
                </div>
                
                {result.hasDistortion && result.distortionTypes.length > 0 && (
                  <div className="flex-1">
                    <p className="text-sm text-slate-600 dark:text-slate-400">Distortion Type(s)</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {result.distortionTypes.map((type, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200 rounded-full text-sm font-medium"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Stage 1: Subjectivity Assessment */}
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">
                📊 Stage 1: Subjectivity Assessment
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Objective Facts:
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-3 rounded">
                    {result.stages.stage1_subjectivity.objectiveFacts}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Subjective Thoughts:
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-3 rounded">
                    {result.stages.stage1_subjectivity.subjectiveThoughts}
                  </p>
                </div>
              </div>
            </div>

            {/* Stage 2: Contrastive Reasoning */}
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">
                ⚖️ Stage 2: Contrastive Reasoning
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Supporting Reasoning:
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-3 rounded">
                    {result.stages.stage2_contrastive.supportingReasoning}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Contradicting Reasoning:
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-3 rounded">
                    {result.stages.stage2_contrastive.contradictingReasoning}
                  </p>
                </div>
              </div>
            </div>

            {/* Stage 3: Schema Analysis */}
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">
                🧠 Stage 3: Schema Analysis
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Underlying Schema:
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-3 rounded">
                    {result.stages.stage3_schema.underlyingSchema}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Cognitive Mode:
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-3 rounded">
                    {result.stages.stage3_schema.cognitiveMode}
                  </p>
                </div>
              </div>
            </div>

            {/* Full Analysis */}
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">
                📄 Complete Analysis Report
              </h3>
              <pre className="text-sm text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-800 p-4 rounded overflow-x-auto whitespace-pre-wrap">
                {result.fullAnalysis}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
