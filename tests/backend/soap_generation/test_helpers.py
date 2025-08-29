import os
import pytest

from backend.soap_generation.helpers import get_llm_api_key


def test_get_llm_api_key_with_env_var() -> None:
    """Tests if the getter function returns the correct key."""
    input_key = "12345 test"
    os.environ["OPENAI_API_KEY"] = input_key
    output_key = get_llm_api_key()
    assert output_key == input_key


def test_get_llm_api_key_without_env_var() -> None:
    """Tests if the getter function returns None when no env var is set."""
    del os.environ["OPENAI_API_KEY"]
    with pytest.raises(Exception):
        _ = get_llm_api_key()


