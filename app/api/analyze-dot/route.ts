import { NextResponse } from 'next/server';
import { DoTPipeline } from '@/lib/dot-pipeline';

export const runtime = 'nodejs'; // Use Node.js runtime for OpenAI SDK
export const maxDuration = 60; // Allow up to 60 seconds for the multi-stage analysis

export async function POST(request: Request) {
  try {
    const { patientSpeech } = await request.json();

    if (!patientSpeech || typeof patientSpeech !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid patientSpeech parameter' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY not configured' },
        { status: 500 }
      );
    }

    console.log('[analyze-dot] Starting analysis for speech:', patientSpeech.substring(0, 100) + '...');

    // Run the complete DoT pipeline
    const pipeline = new DoTPipeline(process.env.OPENAI_API_KEY);
    const result = await pipeline.analyze(patientSpeech);

    console.log('[analyze-dot] Analysis complete');
    console.log('[analyze-dot] Has distortion:', result.hasDistortion);
    console.log('[analyze-dot] Distortion types:', result.distortionTypes);

    return NextResponse.json({
      success: true,
      result: {
        patientSpeech: result.patientSpeech,
        hasDistortion: result.hasDistortion,
        distortionTypes: result.distortionTypes,
        stages: {
          stage1_subjectivity: result.stage1_subjectivity,
          stage2_contrastive: result.stage2_contrastive,
          stage3_schema: result.stage3_schema
        },
        fullAnalysis: result.fullAnalysis
      }
    });

  } catch (error) {
    console.error('[analyze-dot] Error:', error);
    
    return NextResponse.json(
      { 
        error: 'Analysis failed',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
