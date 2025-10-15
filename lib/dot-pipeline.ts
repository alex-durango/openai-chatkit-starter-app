/**
 * Diagnosis of Thought (DoT) Pipeline Implementation
 * Based on "Empowering Psychotherapy with Large Language Models: 
 * Cognitive Distortion Detection through Diagnosis of Thought Prompting"
 * (Chen et al., EMNLP 2023)
 * 
 * Simplified implementation using OpenAI SDK directly
 */

import OpenAI from 'openai';
import { z } from 'zod';

// Cognitive distortion types from CBT literature
export const COGNITIVE_DISTORTIONS = [
  'Personalization',
  'Mind Reading',
  'Overgeneralization',
  'All-or-nothing thinking',
  'Emotional reasoning',
  'Labeling',
  'Magnification',
  'Mental filter',
  'Should statements',
  'Fortune-telling'
] as const;

// Stage 1: Subjectivity Assessment Output
const SubjectivityOutput = z.object({
  objectiveFacts: z.string().describe('The objective facts/situation from the patient speech'),
  subjectiveThoughts: z.string().describe('The subjective thoughts/opinions from the patient speech')
});

// Stage 2: Contrastive Reasoning Output
const ContrastiveOutput = z.object({
  supportingReasoning: z.string().describe('Reasoning that supports the patient\'s thoughts'),
  contradictingReasoning: z.string().describe('Reasoning that contradicts the patient\'s thoughts')
});

// Stage 3: Schema Analysis Output
const SchemaOutput = z.object({
  underlyingSchema: z.string().describe('The underlying thought schema and cognitive patterns'),
  cognitiveMode: z.string().describe('The cognitive mode identified')
});

// Final Assessment Output
const DistortionAssessment = z.object({
  hasDistortion: z.boolean().describe('Whether cognitive distortion is present'),
  reasoning: z.string().describe('Reasoning for the assessment')
});

// Final Classification Output
const DistortionClassification = z.object({
  distortionTypes: z.array(z.string()).max(2).describe('Up to 2 dominant distortion types'),
  explanation: z.string().describe('Explanation of the classification')
});

// Complete Pipeline Result
export interface DoTPipelineResult {
  patientSpeech: string;
  stage1_subjectivity: z.infer<typeof SubjectivityOutput>;
  stage2_contrastive: z.infer<typeof ContrastiveOutput>;
  stage3_schema: z.infer<typeof SchemaOutput>;
  hasDistortion: boolean;
  distortionTypes: string[];
  fullAnalysis: string;
}

const DISTORTION_DEFINITIONS = `
Here are the 10 common cognitive distortions we consider:

1. **Personalization**: Taking blame for situations involving many factors out of one's control.
   Example: "My son is pretty quiet today. I wonder what I did to upset him."

2. **Mind Reading**: Suspecting what others are thinking or their motivations without evidence.
   Example: "My house was dirty when my friends came over, they must think I'm a slob!"

3. **Overgeneralization**: Drawing major conclusions from limited information.
   Example: "Last time I was in the pool I almost drowned, I am a terrible swimmer and should not go into the water again."

4. **All-or-nothing thinking**: Seeing situations as black or white, only two possible outcomes.
   Example: "If I cannot get my Ph.D., then I am a total failure."

5. **Emotional reasoning**: Letting feelings override facts.
   Example: "Even though Steve is here at work late every day, I know I work harder than anyone else at my job."

6. **Labeling**: Giving labels without finding out more information.
   Example: "My daughter would never do anything I disapproved of."

7. **Magnification**: Emphasizing negatives or minimizing positives.
   Example: "My professor said he made some corrections on my paper, so I know I'll probably fail the class."

8. **Mental filter**: Placing attention only on negatives, filtering out positives.
   Example: "My husband says he wishes I was better at housekeeping, so I must be a lousy wife."

9. **Should statements**: Ironclad rules about how one should behave (doesn't require the word "should").
   Example: "I should get all A's to be a good student."

10. **Fortune-telling**: Expecting things to happen a certain way (doesn't require future tense).
    Example: "I was afraid of job interviews so I decided to start my own thing."
`;

export class DoTPipeline {
  private openai: OpenAI;

  constructor(apiKey?: string) {
    this.openai = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY
    });
  }

  /**
   * Run the complete Diagnosis of Thought pipeline on patient speech
   */
  async analyze(patientSpeech: string): Promise<DoTPipelineResult> {
    console.log('🔍 Starting DoT Analysis Pipeline...\n');

    try {
      // STAGE 1: Subjectivity Assessment
      console.log('📊 Stage 1: Subjectivity Assessment');
      const stage1Output = await this.runSubjectivityAssessment(patientSpeech);
      console.log('✓ Objective facts:', stage1Output.objectiveFacts);
      console.log('✓ Subjective thoughts:', stage1Output.subjectiveThoughts);
      console.log();

      // STAGE 2: Contrastive Reasoning
      console.log('⚖️  Stage 2: Contrastive Reasoning');
      const stage2Output = await this.runContrastiveReasoning(patientSpeech, stage1Output);
      console.log('✓ Supporting reasoning:', stage2Output.supportingReasoning);
      console.log('✓ Contradicting reasoning:', stage2Output.contradictingReasoning);
      console.log();

      // STAGE 3: Schema Analysis
      console.log('🧠 Stage 3: Schema Analysis');
      const stage3Output = await this.runSchemaAnalysis(patientSpeech, stage1Output, stage2Output);
      console.log('✓ Underlying schema:', stage3Output.underlyingSchema);
      console.log('✓ Cognitive mode:', stage3Output.cognitiveMode);
      console.log();

      // FINAL ASSESSMENT: Check for distortion
      console.log('🎯 Final Assessment: Distortion Detection');
      const assessment = await this.runDistortionAssessment(
        patientSpeech,
        stage1Output,
        stage2Output,
        stage3Output
      );
      console.log('✓ Has distortion:', assessment.hasDistortion);
      console.log('✓ Reasoning:', assessment.reasoning);
      console.log();

      let distortionTypes: string[] = [];

      // FINAL CLASSIFICATION: Only if distortion detected
      if (assessment.hasDistortion) {
        console.log('🏷️  Final Classification: Distortion Types');
        const classification = await this.runDistortionClassification(
          patientSpeech,
          stage1Output,
          stage2Output,
          stage3Output
        );
        distortionTypes = classification.distortionTypes;
        console.log('✓ Distortion types:', distortionTypes.join(', '));
        console.log('✓ Explanation:', classification.explanation);
      } else {
        console.log('No cognitive distortions detected - skipping classification.');
      }

      // Build full analysis narrative
      const fullAnalysis = this.buildAnalysisNarrative(
        patientSpeech,
        stage1Output,
        stage2Output,
        stage3Output,
        assessment.hasDistortion,
        distortionTypes,
        assessment.reasoning
      );

      console.log('\n✅ DoT Analysis Complete!\n');

      return {
        patientSpeech,
        stage1_subjectivity: stage1Output,
        stage2_contrastive: stage2Output,
        stage3_schema: stage3Output,
        hasDistortion: assessment.hasDistortion,
        distortionTypes,
        fullAnalysis
      };

    } catch (error) {
      console.error('❌ Pipeline error:', error);
      throw error;
    }
  }

  private async runSubjectivityAssessment(patientSpeech: string) {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an expert psychological analyst performing subjectivity assessment.

Your task is to separate objective facts from subjective thoughts in the patient's speech.

Patient speech contains a mixture of:
- Reality (objective facts) - things that actually happened
- Interpretations/opinions (subjective thoughts) - the patient's beliefs, assumptions, or feelings about what happened

Carefully analyze the patient speech and identify:
1. What is the SITUATION? Find out the FACTS that are OBJECTIVE - what actually happened that can be verified.
2. What is the patient THINKING or IMAGINING? Find out the THOUGHTS or OPINIONS that are SUBJECTIVE - their interpretations, beliefs, or assumptions.

Be precise and thorough. This forms the foundation for diagnosing cognitive distortions.

You must respond in JSON format with this structure:
{
  "objectiveFacts": "string describing objective facts",
  "subjectiveThoughts": "string describing subjective thoughts"
}`
        },
        {
          role: 'user',
          content: `Patient Speech: "${patientSpeech}"

Please analyze this speech and separate objective facts from subjective thoughts.`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error('No response from model');
    
    const parsed = JSON.parse(content);
    return SubjectivityOutput.parse(parsed);
  }

  private async runContrastiveReasoning(
    patientSpeech: string,
    stage1Output: z.infer<typeof SubjectivityOutput>
  ) {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an expert psychological analyst performing contrastive reasoning analysis.

Your task is to elicit reasoning processes that both SUPPORT and CONTRADICT the patient's subjective thoughts.

This contrastive analysis helps reveal how the patient ascertains the veracity of their thoughts. By examining two different interpretations based on the same situation, thought schemas can be identified more clearly.

Provide:
1. SUPPORTING REASONING: What reasoning makes the patient think their thought is TRUE? What evidence or logic supports their subjective interpretation?
2. CONTRADICTING REASONING: What reasoning suggests the thought is NOT TRUE? What alternative explanations or contradictory evidence exists?

Be balanced and thorough in both perspectives.

You must respond in JSON format with this structure:
{
  "supportingReasoning": "string with supporting reasoning",
  "contradictingReasoning": "string with contradicting reasoning"
}`
        },
        {
          role: 'user',
          content: `Patient Speech: "${patientSpeech}"

Analysis from previous stage:
- Objective Facts: ${stage1Output.objectiveFacts}
- Subjective Thoughts: ${stage1Output.subjectiveThoughts}

Analyze the patient's subjective thoughts and provide both supporting and contradicting reasoning.`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error('No response from model');
    
    const parsed = JSON.parse(content);
    return ContrastiveOutput.parse(parsed);
  }

  private async runSchemaAnalysis(
    patientSpeech: string,
    stage1Output: z.infer<typeof SubjectivityOutput>,
    stage2Output: z.infer<typeof ContrastiveOutput>
  ) {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an expert psychological analyst performing cognitive schema analysis.

Your task is to identify the underlying THOUGHT SCHEMAS and COGNITIVE PATTERNS.

Schemas are cognitive structures that organize knowledge, beliefs, and expectations. Analyze:
1. WHY does the patient come up with the reasoning process that supports their thought?
2. What is the UNDERLYING COGNITION MODE?
3. What cognitive patterns or structures are revealed?

Focus on deep cognitive modes and thought patterns that explain how the patient processes information.

You must respond in JSON format with this structure:
{
  "underlyingSchema": "string describing the underlying thought schema",
  "cognitiveMode": "string describing the cognitive mode"
}`
        },
        {
          role: 'user',
          content: `Patient Speech: "${patientSpeech}"

SUBJECTIVITY ASSESSMENT:
- Objective Facts: ${stage1Output.objectiveFacts}
- Subjective Thoughts: ${stage1Output.subjectiveThoughts}

CONTRASTIVE REASONING:
- Supporting: ${stage2Output.supportingReasoning}
- Contradicting: ${stage2Output.contradictingReasoning}

Identify the underlying thought schemas and cognitive patterns based on the previous analysis.`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error('No response from model');
    
    const parsed = JSON.parse(content);
    return SchemaOutput.parse(parsed);
  }

  private async runDistortionAssessment(
    patientSpeech: string,
    stage1Output: z.infer<typeof SubjectivityOutput>,
    stage2Output: z.infer<typeof ContrastiveOutput>,
    stage3Output: z.infer<typeof SchemaOutput>
  ) {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an expert clinical psychologist assessing cognitive distortions.

${DISTORTION_DEFINITIONS}

Based on the complete Diagnosis of Thought analysis, determine:
1. Does the patient speech contain cognitive distortion? (Yes/No)
2. Provide clear reasoning for your assessment.

Consider all the evidence from the three-stage analysis.

You must respond in JSON format with this structure:
{
  "hasDistortion": true or false,
  "reasoning": "string explaining the assessment"
}`
        },
        {
          role: 'user',
          content: `PATIENT SPEECH: ${patientSpeech}

SUBJECTIVITY ASSESSMENT:
- Objective Facts: ${stage1Output.objectiveFacts}
- Subjective Thoughts: ${stage1Output.subjectiveThoughts}

CONTRASTIVE REASONING:
- Supporting: ${stage2Output.supportingReasoning}
- Contradicting: ${stage2Output.contradictingReasoning}

SCHEMA ANALYSIS:
- Underlying Schema: ${stage3Output.underlyingSchema}
- Cognitive Mode: ${stage3Output.cognitiveMode}

Based on this comprehensive analysis, determine if cognitive distortion is present.`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error('No response from model');
    
    const parsed = JSON.parse(content);
    return DistortionAssessment.parse(parsed);
  }

  private async runDistortionClassification(
    patientSpeech: string,
    stage1Output: z.infer<typeof SubjectivityOutput>,
    stage2Output: z.infer<typeof ContrastiveOutput>,
    stage3Output: z.infer<typeof SchemaOutput>
  ) {
    const completion = await this.openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are an expert clinical psychologist classifying cognitive distortion types.

${DISTORTION_DEFINITIONS}

Identify the SPECIFIC TYPE(S) of cognitive distortion present.

Rules:
- There may be one type or multiple types involved
- If multiple types exist, identify the TOP 2 DOMINANT ones
- Choose from the 10 distortion types listed above
- Provide clear explanation for your classification

Be precise and base your classification on the patterns revealed in the DoT analysis.

You must respond in JSON format with this structure:
{
  "distortionTypes": ["type1", "type2"],
  "explanation": "string explaining the classification"
}`
        },
        {
          role: 'user',
          content: `PATIENT SPEECH: ${patientSpeech}

COMPLETE ANALYSIS:
Subjectivity: ${JSON.stringify(stage1Output, null, 2)}
Contrastive: ${JSON.stringify(stage2Output, null, 2)}
Schema: ${JSON.stringify(stage3Output, null, 2)}

Classify the specific type(s) of cognitive distortion present.`
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3
    });

    const content = completion.choices[0].message.content;
    if (!content) throw new Error('No response from model');
    
    const parsed = JSON.parse(content);
    return DistortionClassification.parse(parsed);
  }

  /**
   * Build a comprehensive analysis narrative
   */
  private buildAnalysisNarrative(
    patientSpeech: string,
    stage1Output: z.infer<typeof SubjectivityOutput>,
    stage2Output: z.infer<typeof ContrastiveOutput>,
    stage3Output: z.infer<typeof SchemaOutput>,
    hasDistortion: boolean,
    distortionTypes: string[],
    reasoning: string
  ): string {
    return `
DIAGNOSIS OF THOUGHT ANALYSIS
==============================

PATIENT SPEECH:
"${patientSpeech}"

STAGE 1 - SUBJECTIVITY ASSESSMENT:
Objective Facts: ${stage1Output.objectiveFacts}
Subjective Thoughts: ${stage1Output.subjectiveThoughts}

STAGE 2 - CONTRASTIVE REASONING:
Supporting: ${stage2Output.supportingReasoning}
Contradicting: ${stage2Output.contradictingReasoning}

STAGE 3 - SCHEMA ANALYSIS:
Underlying Schema: ${stage3Output.underlyingSchema}
Cognitive Mode: ${stage3Output.cognitiveMode}

ASSESSMENT:
Cognitive Distortion Present: ${hasDistortion ? 'YES' : 'NO'}
Reasoning: ${reasoning}

${hasDistortion ? `CLASSIFICATION:
Distortion Types: ${distortionTypes.join(', ')}` : ''}
    `.trim();
  }
}
