import pandas as pd
from dataclasses import dataclass

# here dataclass makes it easy to store and access data as attributes. Also helpful for some tasks like storing in DB or running evaluation or generating UI output.
@dataclass
class ParsedData:
    transcript: str
    S: str
    O: str
    A: str
    P: str


# Load and parse the dataset
class SOAPDataloader:

    def __init__(self, test_csv_path: str) -> None:
        self.df = pd.read_csv(test_csv_path) # Loads the CSV into self.df
        self.final_list = self._preprocess() # Automatically preprocesses it into a list of ParsedData objects stored in self.final_list
        
    
    def _preprocess(self) -> list[ParsedData]:
        data = []
        for row in self.df.iterrows():
            input_string = row[1]["data"]

            # extract the transcript between [INST] and [/INST]
            inst_start = input_string.find("[INST]") + len("[INST]")
            inst_end = input_string.find("[/INST]")
            transcript = input_string[inst_start:inst_end].strip()
            
            # Extracts the SOAP section after [/INST] and before </s>
            soap_section = input_string.split("[/INST]")[1].split("</s>")[0].strip()

            # Expected order: S: s1 O: s2 A: s3 P s4
            s_start = soap_section.find("S:") + 2
            o_start = soap_section.find("O:")
            a_start = soap_section.find("A:")
            p_start = soap_section.find("P:")

            s = soap_section[s_start:o_start].strip()
            o = soap_section[o_start + 2:a_start].strip()
            a = soap_section[a_start + 2:p_start].strip()
            p = soap_section[p_start + 2:].strip()

            # Append parsed data object to the data list
            data.append(ParsedData(transcript=transcript, S=s, O=o, A=a, P=p))
        
        return data