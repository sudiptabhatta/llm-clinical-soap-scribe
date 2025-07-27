from rouge import Rouge

rouge = Rouge()

def soap_eval(pred_soap: str, gt_soap: str) -> tuple:
    # rouge.get_scores returns a list of dict which contains rouge-1, rouge-2, rouge-l. To compute rouge-1, [0] is needed.
    scores = rouge.get_scores(pred_soap, gt_soap)[0]

    rouge_1 = scores['rouge-1']['f']
    rouge_l = scores['rouge-l']['f']

    return (rouge_1, rouge_l)