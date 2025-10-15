# DoT (Diagnosis of Thought) Analyzer - Implementation Guide

## Overview

This application now includes a complete implementation of the **Diagnosis of Thought (DoT) prompting system** for detecting cognitive distortions in patient speech. The system uses a multi-stage analysis approach based on the research paper "Empowering Psychotherapy with Large Language Models: Cognitive Distortion Detection through Diagnosis of Thought Prompting" (Chen et al., EMNLP 2023).

## What is DoT?

The Diagnosis of Thought system analyzes patient speech through **three sequential reasoning stages** to identify and classify cognitive distortions:

1. **Stage 1 - Subjectivity Assessment**: Separates objective facts from subjective thoughts
2. **Stage 2 - Contrastive Reasoning**: Explores both supporting and contradicting evidence
3. **Stage 3 - Schema Analysis**: Identifies underlying thought patterns and cognitive modes

After these three stages, the system:
- **Assesses** whether cognitive distortion is present
- **Classifies** the specific type(s) of distortion (if detected)

## Accessing the DoT Analyzer

The application now has two interfaces:

1. **Original ChatKit Interface**: `http://localhost:3000/`
   - Uses your workflow ID from Agent Builder
   - Real-time chat interface

2. **NEW DoT Analyzer**: `http://localhost:3000/dot-analyzer`
   - Direct multi-agent workflow implementation
   - Shows each stage of the analysis in detail
   - Perfect for understanding how the workflow processes text

## Using the DoT Analyzer

### Step 1: Access the Interface

Navigate to: **`http://localhost:3000/dot-analyzer`**

### Step 2: Input Patient Speech

You can either:
- Type your own text in the textarea
- Click one of the example buttons to try pre-loaded cases

### Step 3: Run the Analysis

Click **"Analyze with DoT Pipeline"**

⏱️ **Note**: The complete analysis takes 30-60 seconds as it runs through all 5 stages sequentially.

### Step 4: Review Results

The results show:

#### Summary Card
- Whether cognitive distortion was detected (YES/NO)
- Type(s) of distortion identified (if any)

#### Stage-by-Stage Breakdown

**📊 Stage 1: Subjectivity Assessment**
- Objective Facts: What actually happened
- Subjective Thoughts: The patient's interpretations

**⚖️ Stage 2: Contrastive Reasoning**
- Supporting Reasoning: Why the thought might be true
- Contradicting Reasoning: Why the thought might not be true

**🧠 Stage 3: Schema Analysis**
- Underlying Schema: Deep thought patterns
- Cognitive Mode: How the patient processes information

**📄 Complete Analysis Report**
- Full formatted report with all findings

## Cognitive Distortions Detected

The system can identify these 10 types of cognitive distortions:

1. **Personalization** - Taking blame for things outside your control
2. **Mind Reading** - Assuming you know what others are thinking
3. **Overgeneralization** - Drawing broad conclusions from limited info
4. **All-or-nothing thinking** - Seeing only two extreme outcomes
5. **Emotional reasoning** - Letting feelings override facts
6. **Labeling** - Applying labels without sufficient information
7. **Magnification** - Exaggerating negatives or minimizing positives
8. **Mental filter** - Focusing only on negatives
9. **Should statements** - Rigid rules about behavior
10. **Fortune-telling** - Predicting negative outcomes

## Example Use Cases

### Example 1: Magnification
**Input:**
```
My professor said he made some corrections on my paper, 
so I know I'll probably fail the class.
```

**Expected Detection:** Magnification (exaggerating the significance of corrections)

### Example 2: Personalization
**Input:**
```
My son is pretty quiet today. I wonder what I did to upset him.
```

**Expected Detection:** Personalization (assuming responsibility without evidence)

### Example 3: Mind Reading
**Input:**
```
My advisor was quiet in our meeting today. He must have done something wrong 
that upsets my advisor. I probably disappointed him with my research progress.
```

**Expected Detection:** Mind Reading (assuming the advisor's thoughts)

## Technical Implementation

### Architecture

```
Frontend (React/Next.js)
    ↓
API Endpoint (/api/analyze-dot)
    ↓
DoT Pipeline (lib/dot-pipeline.ts)
    ↓
OpenAI API (GPT-4o)
    ├→ Stage 1: Subjectivity Assessment
    ├→ Stage 2: Contrastive Reasoning
    ├→ Stage 3: Schema Analysis
    ├→ Assessment: Distortion Detection
    └→ Classification: Distortion Types
```

### Files Created

- **`/lib/dot-pipeline.ts`** - Core DoT pipeline implementation
- **`/app/api/analyze-dot/route.ts`** - API endpoint
- **`/app/dot-analyzer/page.tsx`** - UI for the analyzer

### Configuration

The DoT pipeline uses your `OPENAI_API_KEY` from `.env.local`. No additional configuration needed!

## Monitoring the Pipeline

All stages log detailed information to the server console. To see the full pipeline execution:

1. Keep your terminal open where `npm run dev` is running
2. Submit an analysis
3. Watch the console output:

```
🔍 Starting DoT Analysis Pipeline...

📊 Stage 1: Subjectivity Assessment
✓ Objective facts: [output]
✓ Subjective thoughts: [output]

⚖️  Stage 2: Contrastive Reasoning
✓ Supporting reasoning: [output]
✓ Contradicting reasoning: [output]

🧠 Stage 3: Schema Analysis
✓ Underlying schema: [output]
✓ Cognitive mode: [output]

🎯 Final Assessment: Distortion Detection
✓ Has distortion: true/false
✓ Reasoning: [output]

🏷️  Final Classification: Distortion Types
✓ Distortion types: [types]
✓ Explanation: [explanation]

✅ DoT Analysis Complete!
```

## Debugging

### Issue: Analysis Takes Too Long
- **Cause**: Each stage calls GPT-4o sequentially
- **Solution**: This is expected. The complete pipeline takes 30-60 seconds.

### Issue: "OPENAI_API_KEY not configured"
- **Cause**: API key not set in environment
- **Solution**: Ensure `.env.local` has `OPENAI_API_KEY=sk-...`

### Issue: Rate Limit Errors
- **Cause**: Too many requests to OpenAI API
- **Solution**: Wait a minute between analyses or upgrade your OpenAI plan

## Comparison: ChatKit vs DoT Analyzer

| Feature | ChatKit Interface | DoT Analyzer |
|---------|------------------|--------------|
| Speed | Fast (streaming) | Slower (30-60s) |
| Visibility | Black box | Full stage visibility |
| Use Case | Chat conversations | Detailed analysis |
| Output | Natural responses | Structured diagnosis |
| Best For | User interaction | Debugging & research |

## Next Steps

Now that you have the DoT analyzer working, you can:

1. **Test Different Cases**: Try various patient speech examples
2. **Compare Results**: See how different phrasings affect detection
3. **Integrate into Chat**: Use the DoT pipeline as part of your chatbot workflow
4. **Customize Stages**: Modify prompts in `lib/dot-pipeline.ts` to adjust behavior
5. **Add More Stages**: Extend the pipeline with additional analysis steps

## Research Reference

This implementation is based on:

**"Empowering Psychotherapy with Large Language Models: Cognitive Distortion Detection through Diagnosis of Thought Prompting"**  
Chen, Z., Lu, Y., & Wang, W. Y. (2023). *Findings of EMNLP 2023.*

The paper demonstrated that DoT prompting improves cognitive distortion detection:
- **GPT-4 with DoT**: 82.77% F1 score (vs 75.24% baseline)
- **Better interpretability**: Structured reasoning at each stage

## Important Disclaimer

⚠️ **This tool is for research and development purposes only.**

- NOT a replacement for professional mental health assessment
- Should only be used to ASSIST licensed mental health professionals
- Requires human oversight and clinical judgment
- Always obtain informed consent when using AI in clinical settings
- Comply with HIPAA and relevant privacy regulations

## Support

If you encounter issues:

1. Check the server console for detailed error messages
2. Verify your OpenAI API key is valid
3. Ensure you have GPT-4 API access
4. Review the LOGGING.md guide for debugging tips

---

**Ready to test?** Visit `http://localhost:3000/dot-analyzer` and try it out! 🚀
